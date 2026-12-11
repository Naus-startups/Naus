import "server-only";

// Configuração do Contentful, lida só no servidor.
// O token nunca deve usar o prefixo NEXT_PUBLIC_, senão iria parar ao navegador.

export type ConfigContentful = {
  space: string;
  accessToken: string;
  environment: string;
};

export class ContentfulConfigError extends Error {
  constructor(readonly emFalta: string[]) {
    super(`Variáveis do Contentful em falta: ${emFalta.join(", ")}`);
    this.name = "ContentfulConfigError";
  }
}

function ler(nome: string) {
  const valor = process.env[nome]?.trim();
  return valor ? valor : undefined;
}

export function lerConfigContentful(): ConfigContentful {
  const space = ler("CONTENTFUL_SPACE_ID");
  const accessToken = ler("CONTENTFUL_ACCESS_TOKEN");

  const emFalta = [
    !space && "CONTENTFUL_SPACE_ID",
    !accessToken && "CONTENTFUL_ACCESS_TOKEN",
  ].filter((nome): nome is string => Boolean(nome));

  if (!space || !accessToken) throw new ContentfulConfigError(emFalta);

  return {
    space,
    accessToken,
    // Opcional: sem valor, usa-se o ambiente principal
    environment: ler("CONTENTFUL_ENVIRONMENT") ?? "master",
  };
}

export function contentfulConfigurado() {
  return Boolean(ler("CONTENTFUL_SPACE_ID") && ler("CONTENTFUL_ACCESS_TOKEN"));
}
