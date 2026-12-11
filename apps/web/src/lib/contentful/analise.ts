import { mapearBloco } from "@/lib/contentful/mappers";
import { ETIQUETAS_SECAO, type ChaveSecao } from "@/lib/contentful/secoes";
import { TIPO_NAUS_DIGITAL } from "@/lib/contentful/types";

// Lógica pura do diagnóstico (sem pedidos à API), para poder ser testada à parte.
// As regras por secção repetem as dos componentes em src/components.

// ---------- Paginação ----------

export const POR_PAGINA = 100;
// Travão de segurança: 50 páginas de 100 = 5000 entradas
export const MAX_PAGINAS = 50;

export type Pagina<T> = { items: T[]; total: number };
export type ResultadoPaginado<T> = { items: T[]; total: number; paginas: number; truncado: boolean };

// O Contentful recusa respostas acima de ~7 MB com 400 "Response size too big"
export function respostaDemasiadoGrande(err: unknown) {
  return err instanceof Error && /Response size too big/i.test(err.message);
}

/** Lê todas as páginas de uma coleção. Se a resposta for grande demais, reduz o tamanho da página. */
export async function lerTodasAsPaginas<T>(
  buscar: (skip: number, limit: number) => Promise<Pagina<T>>,
  opcoes: { porPagina?: number; maxPaginas?: number } = {},
): Promise<ResultadoPaginado<T>> {
  const maxPaginas = opcoes.maxPaginas ?? MAX_PAGINAS;
  let limit = opcoes.porPagina ?? POR_PAGINA;
  const items: T[] = [];
  let total = 0;
  let paginas = 0;

  while (true) {
    let pagina: Pagina<T>;
    try {
      pagina = await buscar(items.length, limit);
    } catch (err) {
      if (respostaDemasiadoGrande(err) && limit > 1) {
        limit = Math.ceil(limit / 2);
        continue;
      }
      throw err;
    }

    paginas++;
    total = pagina.total;
    items.push(...pagina.items);

    if (pagina.items.length === 0 || items.length >= total) return { items, total, paginas, truncado: false };
    if (paginas >= maxPaginas) return { items, total, paginas, truncado: true };
  }
}

// ---------- Análise das secções ----------

export type EntradaBruta = {
  sys: { id: string; type: string; updatedAt?: string; contentType?: { sys: { id: string } } };
  fields?: Record<string, unknown>;
  metadata?: { tags?: { sys: { id: string } }[] };
};

type Regra = { referencias: "nenhuma" | "titulo" | "titulo-e-numero"; textoPrecisaTitulo: boolean };

const REGRAS: Record<ChaveSecao, Regra> = {
  inicio: { referencias: "nenhuma", textoPrecisaTitulo: false },
  sobre: { referencias: "titulo-e-numero", textoPrecisaTitulo: false },
  servicos: { referencias: "titulo", textoPrecisaTitulo: true },
  produtos: { referencias: "titulo", textoPrecisaTitulo: true },
  projetos: { referencias: "titulo", textoPrecisaTitulo: true },
  contactos: { referencias: "nenhuma", textoPrecisaTitulo: false },
};

export type EstadoSecao = "completa" | "parcial" | "vazia" | "etiqueta_inexistente";

export type AnaliseReferencias = {
  ligadas: number;
  validas: number;
  naoPublicadas: number;
  outroTipo: number;
  invalidas: { id: string; titulo: string | null; motivo: string }[];
};

export type AnaliseSecao = {
  secao: ChaveSecao;
  etiqueta: string;
  etiquetaPublica: boolean;
  estado: EstadoSecao;
  preenchida: boolean;
  entradaPrincipal: { id: string; titulo: string | null; atualizada: string | null } | null;
  candidatas: number;
  campos: { titulo: boolean; texto: boolean } | null;
  referencias: AnaliseReferencias | null;
  avisos: string[];
};

export type AnaliseGlobal = {
  secoes: AnaliseSecao[];
  avisos: string[];
  // Entradas sem etiqueta de secção que nenhuma outra entrada referencia: não aparecem no site
  semUso: { id: string; titulo: string | null }[];
};

const etiquetasDe = (e: EntradaBruta) => (e.metadata?.tags ?? []).map((t) => t.sys.id);
const ligacoesDe = (e: EntradaBruta): EntradaBruta[] =>
  Array.isArray(e.fields?.referenciaNuas) ? (e.fields.referenciaNuas as EntradaBruta[]) : [];
const tituloDe = (e: EntradaBruta) => mapearBloco(e)?.titulo ?? null;

function analisarReferencias(principal: EntradaBruta, regra: Regra): AnaliseReferencias {
  const resultado: AnaliseReferencias = { ligadas: 0, validas: 0, naoPublicadas: 0, outroTipo: 0, invalidas: [] };

  for (const ref of ligacoesDe(principal)) {
    resultado.ligadas++;
    // Ligação que o Contentful não conseguiu resolver: rascunho, arquivada ou apagada
    if (ref.sys.type === "Link") {
      resultado.naoPublicadas++;
      resultado.invalidas.push({ id: ref.sys.id, titulo: null, motivo: "não publicada ou apagada" });
      continue;
    }
    if (ref.sys.contentType?.sys.id !== TIPO_NAUS_DIGITAL) {
      resultado.outroTipo++;
      resultado.invalidas.push({ id: ref.sys.id, titulo: null, motivo: "não é do tipo Naus Digital" });
      continue;
    }

    const bloco = mapearBloco(ref);
    if (!bloco?.titulo) {
      resultado.invalidas.push({ id: ref.sys.id, titulo: null, motivo: "sem título" });
    } else if (regra.referencias === "titulo-e-numero" && bloco.numero === null) {
      resultado.invalidas.push({ id: ref.sys.id, titulo: bloco.titulo, motivo: "sem número" });
    } else {
      resultado.validas++;
    }
  }
  return resultado;
}

/** Aplica às entradas as mesmas regras que o site usa para escolher e mostrar cada secção. */
export function analisarSecoes(entradas: EntradaBruta[], etiquetasPublicas: Set<string>): AnaliseGlobal {
  const avisos: string[] = [];

  // IDs referenciados por outras entradas (resolvidos ou não)
  const referenciados = new Set(entradas.flatMap((e) => ligacoesDe(e).map((r) => r.sys.id)));
  const todasAsEtiquetas = new Set<string>(Object.values(ETIQUETAS_SECAO));

  const secoes = (Object.entries(ETIQUETAS_SECAO) as [ChaveSecao, string][]).map(([secao, etiqueta]): AnaliseSecao => {
    const regra = REGRAS[secao];
    const etiquetaPublica = etiquetasPublicas.has(etiqueta);
    const avisosSecao: string[] = [];

    // O site fica com a mais recente (ordem -sys.updatedAt)
    const candidatas = entradas
      .filter((e) => etiquetasDe(e).includes(etiqueta))
      .sort((a, b) => (b.sys.updatedAt ?? "").localeCompare(a.sys.updatedAt ?? ""));
    const principal = candidatas[0];

    if (!principal) {
      return {
        secao,
        etiqueta,
        etiquetaPublica,
        estado: etiquetaPublica ? "vazia" : "etiqueta_inexistente",
        preenchida: false,
        entradaPrincipal: null,
        candidatas: 0,
        campos: null,
        referencias: null,
        avisos: [
          etiquetaPublica
            ? `Nenhuma entrada publicada tem a etiqueta ${etiqueta}; o site usa o texto do código.`
            : `A etiqueta ${etiqueta} não existe ou não é pública; o site usa o texto do código.`,
        ],
      };
    }

    const bloco = mapearBloco(principal);
    const campos = { titulo: Boolean(bloco?.titulo), texto: Boolean(bloco?.texto) };

    if (candidatas.length > 1) {
      avisosSecao.push(
        `${candidatas.length} entradas têm a etiqueta ${etiqueta}; o site usa a mais recente (${principal.sys.id}). Retire a etiqueta das outras: ${candidatas
          .slice(1)
          .map((c) => c.sys.id)
          .join(", ")}.`,
      );
    }
    if (!campos.titulo) avisosSecao.push("Sem título: o site usa o título do código.");
    if (!campos.texto) avisosSecao.push("Sem texto: o site usa o texto do código.");
    if (regra.textoPrecisaTitulo && campos.texto && !campos.titulo) {
      avisosSecao.push("O texto do cabeçalho só é usado quando o título também está preenchido.");
    }

    let referencias: AnaliseReferencias | null = null;
    if (regra.referencias !== "nenhuma") {
      referencias = analisarReferencias(principal, regra);
      if (referencias.validas === 0) avisosSecao.push("Nenhuma referência válida: o site usa a lista do código.");
      if (referencias.invalidas.length) {
        avisosSecao.push(`${referencias.invalidas.length} referência(s) ignorada(s) pelo site (ver referencias.invalidas).`);
      }
    } else if (ligacoesDe(principal).length) {
      avisosSecao.push("Esta secção não usa referências; as ligadas são ignoradas.");
    }

    const completa = campos.titulo && campos.texto && (referencias === null || referencias.validas > 0);

    return {
      secao,
      etiqueta,
      etiquetaPublica,
      estado: completa ? "completa" : "parcial",
      preenchida: true,
      entradaPrincipal: { id: principal.sys.id, titulo: bloco?.titulo ?? null, atualizada: principal.sys.updatedAt ?? null },
      candidatas: candidatas.length,
      campos,
      referencias,
      avisos: avisosSecao,
    };
  });

  // Uma entrada usada como item que também tem etiqueta de secção pode passar a ser a principal
  for (const e of entradas) {
    const etiquetasSecao = etiquetasDe(e).filter((t) => todasAsEtiquetas.has(t));
    if (etiquetasSecao.length && referenciados.has(e.sys.id)) {
      avisos.push(
        `A entrada ${e.sys.id} ("${tituloDe(e) ?? "sem título"}") é referenciada como item e tem a etiqueta ${etiquetasSecao.join(", ")}: pode substituir a entrada principal quando for editada.`,
      );
    }
    if (etiquetasSecao.length > 1) {
      avisos.push(`A entrada ${e.sys.id} tem várias etiquetas de secção (${etiquetasSecao.join(", ")}).`);
    }
  }

  const semUso = entradas
    .filter((e) => !etiquetasDe(e).some((t) => todasAsEtiquetas.has(t)) && !referenciados.has(e.sys.id))
    .map((e) => ({ id: e.sys.id, titulo: tituloDe(e) }));

  return { secoes, avisos, semUso };
}
