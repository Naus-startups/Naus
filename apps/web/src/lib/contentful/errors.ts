import { ContentfulConfigError } from "@/lib/contentful/config";

// Transforma qualquer erro do Contentful numa descrição segura:
// nunca devolve a mensagem original (pode conter URLs e cabeçalhos do pedido).

export type ErroContentful = {
  tipo: "configuracao" | "autenticacao" | "nao_encontrado" | "limite" | "servico" | "rede" | "desconhecido";
  mensagem: string;
  estado?: number;
};

function estadoHttp(err: unknown): number | undefined {
  if (!(err instanceof Error)) return undefined;
  // O SDK guarda os dados da resposta em JSON na própria mensagem
  try {
    const dados = JSON.parse(err.message) as { status?: unknown };
    return typeof dados.status === "number" ? dados.status : undefined;
  } catch {
    return undefined;
  }
}

export function descreverErroContentful(err: unknown): ErroContentful {
  if (err instanceof ContentfulConfigError) {
    return { tipo: "configuracao", mensagem: `Falta configurar: ${err.emFalta.join(", ")}.` };
  }

  const estado = estadoHttp(err);
  if (estado === 401 || estado === 403) {
    return { tipo: "autenticacao", estado, mensagem: "Token de acesso inválido ou sem permissão." };
  }
  if (estado === 404) {
    return { tipo: "nao_encontrado", estado, mensagem: "Space, environment ou recurso não encontrado." };
  }
  if (estado === 429) {
    return { tipo: "limite", estado, mensagem: "Limite de pedidos do Contentful atingido. Tente mais tarde." };
  }
  if (estado && estado >= 500) {
    return { tipo: "servico", estado, mensagem: "O Contentful está com problemas. Tente mais tarde." };
  }

  const codigo = (err as { code?: unknown } | null)?.code;
  if (typeof codigo === "string" && /^(ECONN|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ECONNABORTED)/.test(codigo)) {
    return { tipo: "rede", mensagem: "Não foi possível ligar ao Contentful (rede ou tempo esgotado)." };
  }

  return { tipo: "desconhecido", estado, mensagem: "Erro inesperado ao consultar o Contentful." };
}
