import type { Metadata } from "next";
import { IMAGEM_PARTILHA } from "@/lib/site";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import ChatBot from "@/components/ChatBot";
import Contato from "@/components/Contato";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { GrelhaProjetos, listaProjetos } from "@/components/Projetos";
import { textoSimples } from "@/lib/contentful/mappers";
import { obterConteudoSite } from "@/lib/contentful/queries";

const descricao =
  "Uma seleção de sites, marcas e sistemas que a Naus Digital criou para empresas de vários setores.";

export const metadata: Metadata = {
  title: "Projetos — Naus Digital",
  description: descricao,
  openGraph: { title: "Projetos — Naus Digital", description: descricao, images: IMAGEM_PARTILHA },
};

// Todos os projetos (a página inicial mostra só os 4 primeiros). A grelha adapta-se ao número:
// um só fica em destaque; dois em duas colunas; três ou mais em três colunas
export default async function PaginaProjetos() {
  const conteudo = await obterConteudoSite();
  const bloco = conteudo.projetos;
  const projetos = listaProjetos(bloco);

  return (
    <>
      <Header />
      <main id="conteudo" className="flex-1">
        <section>
          <div className="container-x pb-24 pt-14 md:pb-36 md:pt-20">
            <CabecalhoPagina
              titulo={bloco?.titulo ?? "Trabalho recente."}
              texto={bloco ? textoSimples(bloco.texto) : "Uma seleção de projetos para empresas de vários setores."}
            />
            <p className="label mt-16 md:mt-24">
              {projetos.length} {projetos.length === 1 ? "projeto" : "projetos"}
            </p>
            <div className={`mt-5 ${projetos.length > 2 ? "" : "max-w-5xl"}`}>
              <GrelhaProjetos projetos={projetos} pagina />
            </div>
          </div>
        </section>
        <Contato conteudo={conteudo.contactos} />
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
