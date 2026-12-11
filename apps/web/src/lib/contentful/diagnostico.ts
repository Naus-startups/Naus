import "server-only";
import { clienteContentfulDiagnostico } from "@/lib/contentful/client";
import { lerConfigContentful } from "@/lib/contentful/config";
import { descreverErroContentful, type ErroContentful } from "@/lib/contentful/errors";
import { mapearBloco, mapearImagem, textoSimples } from "@/lib/contentful/mappers";
import {
  analisarSecoes,
  lerTodasAsPaginas,
  type AnaliseSecao,
  type EntradaBruta,
} from "@/lib/contentful/analise";
import { TIPO_NAUS_DIGITAL, type NausDigitalSkeleton } from "@/lib/contentful/types";

// Verificação da ligação ao Contentful, sem cache. Usada pelo endpoint /api/contentful-test.
// Lê todas as páginas de entradas e etiquetas, para não dar secções vazias por engano.

export type ResultadoDiagnostico =
  | {
      ok: true;
      // false quando a leitura foi cortada pelo travão de páginas: os resultados podem estar incompletos
      completo: boolean;
      ligacao: { spaceId: string; environment: string; duracaoMs: number; pedidos: number };
      contentTypes: { id: string; nome: string; campos: { id: string; nome: string; tipo: string }[] }[];
      etiquetas: { publicas: { id: string; nome: string }[] };
      entradas: {
        total: number;
        lidas: number;
        paginas: number;
        lista: {
          id: string;
          titulo: string | null;
          atualizada: string | null;
          etiquetas: string[];
          numero: number | null;
          texto: string;
          imagem: string | null;
          referencias: { ligadas: number; naoPublicadas: number };
        }[];
        semUso: { id: string; titulo: string | null }[];
      };
      assets: { total: number; exemplos: { id: string; url: string; tipo: string }[] };
      secoes: AnaliseSecao[];
      resumo: { completas: number; parciais: number; vazias: number; etiquetasInexistentes: number };
      avisos: string[];
    }
  | { ok: false; erro: ErroContentful };

export async function diagnosticarContentful(): Promise<ResultadoDiagnostico> {
  try {
    const { space, environment } = lerConfigContentful();
    const cliente = clienteContentfulDiagnostico();
    const inicio = Date.now();

    const [tipos, entradas, etiquetas, assets] = await Promise.all([
      cliente.getContentTypes(),
      lerTodasAsPaginas((skip, limit) =>
        cliente.getEntries<NausDigitalSkeleton>({
          content_type: TIPO_NAUS_DIGITAL,
          // Chega para resolver as referências diretas (principal → itens)
          include: 2,
          skip,
          limit,
          // Ordem estável entre páginas: data e, em empate, o ID
          order: ["-sys.updatedAt", "sys.id"],
        }),
      ),
      // A API de entrega só devolve etiquetas públicas
      lerTodasAsPaginas((skip, limit) => cliente.getTags({ skip, limit })),
      cliente.getAssets({ limit: 5 }),
    ]);

    // Se o conteúdo mudar a meio da leitura, a mesma entrada pode vir em duas páginas
    const porId = new Map<string, EntradaBruta>();
    for (const item of entradas.items as unknown as EntradaBruta[]) porId.set(item.sys.id, item);
    const lista = [...porId.values()];

    const analise = analisarSecoes(lista, new Set(etiquetas.items.map((t) => t.sys.id)));
    const completo = !entradas.truncado && !etiquetas.truncado;
    const avisos = [...analise.avisos];
    if (!completo) {
      avisos.unshift(
        `Leitura interrompida ao fim de ${entradas.paginas} página(s) (${lista.length} de ${entradas.total} entradas): os resultados podem estar incompletos.`,
      );
    }

    const contar = (estado: AnaliseSecao["estado"]) => analise.secoes.filter((s) => s.estado === estado).length;

    return {
      ok: true,
      completo,
      ligacao: {
        spaceId: space,
        environment,
        duracaoMs: Date.now() - inicio,
        pedidos: 2 + entradas.paginas + etiquetas.paginas,
      },
      contentTypes: tipos.items.map((t) => ({
        id: t.sys.id,
        nome: t.name,
        campos: t.fields.map((c) => ({
          id: c.id,
          nome: c.name.trim(),
          tipo: c.type === "Array" ? `Array<${c.items?.linkType ?? c.items?.type}>` : c.linkType ? `Link<${c.linkType}>` : c.type,
        })),
      })),
      etiquetas: { publicas: etiquetas.items.map((t) => ({ id: t.sys.id, nome: t.name })) },
      entradas: {
        total: entradas.total,
        lidas: lista.length,
        paginas: entradas.paginas,
        lista: lista.map((e) => {
          const bloco = mapearBloco(e);
          const ligacoes = Array.isArray(e.fields?.referenciaNuas) ? (e.fields.referenciaNuas as EntradaBruta[]) : [];
          return {
            id: e.sys.id,
            titulo: bloco?.titulo ?? null,
            atualizada: e.sys.updatedAt ?? null,
            etiquetas: bloco?.etiquetas ?? [],
            numero: bloco?.numero ?? null,
            texto: textoSimples(bloco?.texto).slice(0, 160),
            imagem: bloco?.imagem?.url ?? null,
            referencias: {
              ligadas: ligacoes.length,
              naoPublicadas: ligacoes.filter((r) => r.sys.type === "Link").length,
            },
          };
        }),
        semUso: analise.semUso,
      },
      assets: {
        total: assets.total,
        exemplos: assets.items
          .map(mapearImagem)
          .filter((a) => a !== null)
          .map((a) => ({ id: a.id, url: a.url, tipo: a.tipo })),
      },
      secoes: analise.secoes,
      resumo: {
        completas: contar("completa"),
        parciais: contar("parcial"),
        vazias: contar("vazia"),
        etiquetasInexistentes: contar("etiqueta_inexistente"),
      },
      avisos,
    };
  } catch (err) {
    return { ok: false, erro: descreverErroContentful(err) };
  }
}
