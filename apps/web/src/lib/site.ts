// Endereço público do site, usado no sitemap, no robots.txt e nas imagens de partilha.
// Definir NEXT_PUBLIC_SITE_URL com o domínio final (ex.: https://dominio.ao).
// Sem ele, usa o domínio de produção da Vercel e, em último caso, o endereço local.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")
).replace(/\/+$/, "");

// Páginas públicas, para o sitemap
export const PAGINAS = ["/", "/produtos", "/projetos", "/privacidade"] as const;

// Imagem de partilha (app/opengraph-image.tsx). As páginas que definem o seu próprio
// openGraph têm de a repetir, porque esse openGraph substitui o do layout por inteiro.
export const IMAGEM_PARTILHA = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Naus Digital — Sites, marcas e sistemas",
};
