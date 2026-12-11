import type { BlocoNaus } from "@/lib/contentful/types";

// Cada secção do site é preenchida por uma entrada "Naus Digital" com a etiqueta (tag) correspondente.
// Sem entrada etiquetada, a secção mantém o texto que já está no código.
// São os Tag IDs que existem no Contentful (não os nomes). O de Início é mesmo "secoIncio":
// o ID não pode ser mudado depois de criado.
export const ETIQUETAS_SECAO = {
  inicio: "secoIncio",
  sobre: "secaoSobre",
  servicos: "secaoServicos",
  produtos: "secaoProdutos",
  projetos: "secaoProjetos",
  contactos: "secaoContactos",
} as const;

export type ChaveSecao = keyof typeof ETIQUETAS_SECAO;

export type ConteudoSite = Partial<Record<ChaveSecao, BlocoNaus>>;
