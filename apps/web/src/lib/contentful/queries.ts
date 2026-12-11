import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clienteContentful } from "@/lib/contentful/client";
import { contentfulConfigurado } from "@/lib/contentful/config";
import { descreverErroContentful } from "@/lib/contentful/errors";
import { mapearBloco, mapearImagem } from "@/lib/contentful/mappers";
import { ETIQUETAS_SECAO, type ChaveSecao, type ConteudoSite } from "@/lib/contentful/secoes";
import { TIPO_NAUS_DIGITAL, type BlocoNaus, type ImagemCms, type NausDigitalSkeleton } from "@/lib/contentful/types";

// Etiqueta de cache comum a todo o conteúdo do Contentful (para revalidateTag)
export const CACHE_CONTENTFUL = "contentful";

function emCache() {
  // Alterações publicadas no Contentful aparecem no site em cerca de um minuto
  cacheLife("minutes");
  cacheTag(CACHE_CONTENTFUL);
}

const naoNulo = <T,>(valor: T | null): valor is T => valor !== null;

/** Entradas publicadas do tipo "Naus Digital", com referências e imagens resolvidas. */
export async function obterBlocosNaus(opcoes: { etiquetas?: string[]; limite?: number } = {}): Promise<BlocoNaus[]> {
  "use cache";
  emCache();

  const { items } = await clienteContentful().getEntries<NausDigitalSkeleton>({
    content_type: TIPO_NAUS_DIGITAL,
    include: 3,
    limit: opcoes.limite ?? 100,
    order: ["-sys.updatedAt"],
    ...(opcoes.etiquetas?.length ? { "metadata.tags.sys.id[in]": opcoes.etiquetas } : {}),
  });

  return items.map((item) => mapearBloco(item)).filter(naoNulo);
}

/** Uma entrada "Naus Digital" pelo ID, ou null se não existir ou não estiver publicada. */
export async function obterBlocoNaus(id: string): Promise<BlocoNaus | null> {
  "use cache";
  emCache();

  const { items } = await clienteContentful().getEntries<NausDigitalSkeleton>({
    content_type: TIPO_NAUS_DIGITAL,
    "sys.id": id,
    include: 3,
    limit: 1,
  });
  return items[0] ? mapearBloco(items[0]) : null;
}

/** Assets publicados (imagens e outros ficheiros). */
export async function obterImagens(limite = 100): Promise<ImagemCms[]> {
  "use cache";
  emCache();

  const { items } = await clienteContentful().getAssets({ limit: limite });
  return items.map(mapearImagem).filter(naoNulo);
}

/**
 * Conteúdo das secções da página inicial. Nunca lança erro: se o Contentful
 * não estiver configurado ou falhar, devolve {} e o site usa os textos do código.
 */
export async function obterConteudoSite(): Promise<ConteudoSite> {
  if (!contentfulConfigurado()) return {};

  try {
    const blocos = await obterBlocosNaus({ etiquetas: Object.values(ETIQUETAS_SECAO) });
    const conteudo: ConteudoSite = {};

    // Os blocos vêm do mais recente para o mais antigo: fica o mais recente de cada secção
    for (const [chave, etiqueta] of Object.entries(ETIQUETAS_SECAO) as [ChaveSecao, string][]) {
      const bloco = blocos.find((b) => b.etiquetas.includes(etiqueta));
      if (bloco) conteudo[chave] = bloco;
    }
    return conteudo;
  } catch (err) {
    const erro = descreverErroContentful(err);
    console.error(`[contentful] Conteúdo do site indisponível (${erro.tipo}): ${erro.mensagem}`);
    return {};
  }
}
