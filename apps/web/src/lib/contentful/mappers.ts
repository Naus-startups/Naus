import type { Document } from "@contentful/rich-text-types";
import { TIPO_NAUS_DIGITAL, type BlocoNaus, type ImagemCms } from "@/lib/contentful/types";

// Converte as respostas do Contentful (já com as ligações resolvidas) em objetos simples.
// As ligações podem formar ciclos (A → B → A), por isso há um limite de profundidade.

const PROFUNDIDADE_MAXIMA = 3;

type Sys = { id: string; type: string; contentType?: { sys: { id: string } } };
type Bruto = { sys: Sys; fields?: Record<string, unknown>; metadata?: { tags?: { sys: { id: string } }[] } };

function eRecurso(valor: unknown, tipo: "Entry" | "Asset"): valor is Bruto {
  const sys = (valor as Bruto | null)?.sys;
  return typeof sys?.id === "string" && sys.type === tipo;
}

export function mapearImagem(valor: unknown): ImagemCms | null {
  if (!eRecurso(valor, "Asset")) return null;
  const campos = valor.fields ?? {};
  const ficheiro = campos.file as
    | { url?: string; contentType?: string; details?: { image?: { width?: number; height?: number } } }
    | undefined;
  if (!ficheiro?.url) return null;

  const titulo = typeof campos.title === "string" ? campos.title : "";
  const descricao = typeof campos.description === "string" ? campos.description : "";

  return {
    id: valor.sys.id,
    // O Contentful devolve "//images.ctfassets.net/..." sem protocolo
    url: ficheiro.url.startsWith("//") ? `https:${ficheiro.url}` : ficheiro.url,
    alt: descricao || titulo,
    tipo: ficheiro.contentType ?? "",
    largura: ficheiro.details?.image?.width,
    altura: ficheiro.details?.image?.height,
  };
}

type No = { nodeType: string; data?: Record<string, unknown>; content?: No[]; value?: string; marks?: { type: string }[] };

// Troca o "target" das entradas e assets embutidos no Rich Text por versões simples
function limparNo(no: No, profundidade: number): No {
  if (no.nodeType === "text") {
    return { nodeType: "text", value: no.value ?? "", marks: (no.marks ?? []).map((m) => ({ type: m.type })), data: {} };
  }

  const { target, ...data } = no.data ?? {};
  if (eRecurso(target, "Asset")) data.imagem = mapearImagem(target);
  if (eRecurso(target, "Entry")) data.bloco = mapearBloco(target, profundidade + 1);

  return { nodeType: no.nodeType, data, content: (no.content ?? []).map((filho) => limparNo(filho, profundidade)) };
}

export function mapearRichText(valor: unknown, profundidade = 0): Document | null {
  const doc = valor as No | null;
  if (doc?.nodeType !== "document") return null;
  return limparNo(doc, profundidade) as unknown as Document;
}

// Só entradas do tipo "Naus Digital" são convertidas; outras referências são ignoradas
export function mapearBloco(valor: unknown, profundidade = 0): BlocoNaus | null {
  if (!eRecurso(valor, "Entry") || valor.sys.contentType?.sys.id !== TIPO_NAUS_DIGITAL) return null;
  const campos = valor.fields ?? {};
  const podeDescer = profundidade < PROFUNDIDADE_MAXIMA;

  const referencias = podeDescer && Array.isArray(campos.referenciaNuas)
    ? campos.referenciaNuas.map((ref) => mapearBloco(ref, profundidade + 1)).filter((b): b is BlocoNaus => b !== null)
    : [];

  return {
    id: valor.sys.id,
    titulo: typeof campos.tituloNaus === "string" && campos.tituloNaus.trim() ? campos.tituloNaus.trim() : null,
    texto: podeDescer ? mapearRichText(campos.textosNaus, profundidade) : null,
    numero: typeof campos.numeroNusa === "number" ? campos.numeroNusa : null,
    imagem: mapearImagem(campos.midiaaNaus),
    referencias,
    etiquetas: (valor.metadata?.tags ?? []).map((t) => t.sys.id),
  };
}

// Texto simples a partir do Rich Text, para sítios do design que só aceitam uma frase
export function textoSimples(doc: Document | null | undefined): string {
  if (!doc) return "";
  const juntar = (no: No): string =>
    no.nodeType === "text" ? (no.value ?? "") : (no.content ?? []).map(juntar).join(no.nodeType === "document" ? " " : "");
  return juntar(doc as unknown as No).replace(/\s+/g, " ").trim();
}
