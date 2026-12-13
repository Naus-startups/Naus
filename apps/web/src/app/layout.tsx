import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import Estatisticas from "@/components/Estatisticas";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Nos aparelhos Apple usa-se a SF Pro do sistema; nos restantes, a Inter (a mais próxima)
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Só para as letras do logótipo (versão larga, como no ficheiro original)
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const descricao =
  "A Naus Digital junta design e engenharia numa só equipa para criar sites, marcas e sistemas para empresas.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Naus Digital — Sites, marcas e sistemas",
  description: descricao,
  openGraph: {
    type: "website",
    siteName: "Naus Digital",
    title: "Naus Digital — Sites, marcas e sistemas",
    description: descricao,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-AO" className={`${inter.variable} ${archivo.variable} h-full antialiased`}>
      <body id="topo" className="min-h-full flex flex-col font-sans">
        {/* Só aparece ao navegar com o teclado: salta o menu e vai direto ao conteúdo */}
        <a
          href="#conteudo"
          className="btn btn-ink sr-only fixed top-3 left-3 z-50 focus-visible:not-sr-only"
        >
          Saltar para o conteúdo
        </a>
        {children}
        <Estatisticas />
      </body>
    </html>
  );
}
