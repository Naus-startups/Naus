import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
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
    <html lang="pt-BR" className={`${inter.variable} ${archivo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
