import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Página não encontrada — Naus Digital",
};

// Página 404: mesmo cabeçalho e rodapé do site, com caminho de volta ao início
export default function NaoEncontrada() {
  return (
    <>
      <Header />
      <main id="conteudo" className="brilho flex-1">
        <div className="container-x pb-28 pt-20 md:pb-40 md:pt-32">
          <h1 className="intro h-display max-w-[16ch]">Esta página não existe.</h1>
          <p className="intro intro-2 text-intro mt-6 max-w-[40ch]">
            O endereço pode estar errado ou a página pode ter mudado de lugar.
          </p>
          <div className="intro intro-3 mt-12 flex flex-wrap items-center gap-6">
            <Link href="/" className="btn btn-brand">
              Voltar ao início <span aria-hidden>→</span>
            </Link>
            <Link href="/#contactos" className="link-acao">
              Falar connosco <span aria-hidden>›</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
