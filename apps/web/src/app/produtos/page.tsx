import type { Metadata } from "next";
import { IMAGEM_PARTILHA } from "@/lib/site";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import ChatBot from "@/components/ChatBot";
import Contato from "@/components/Contato";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { GrelhaProdutos, listaProdutos } from "@/components/Produtos";
import { textoSimples } from "@/lib/contentful/mappers";
import { obterConteudoSite } from "@/lib/contentful/queries";

const descricao =
  "Soluções criadas e testadas pela Naus Digital, como o Agenda+, prontas a adaptar à sua empresa.";

export const metadata: Metadata = {
  title: "Produtos — Naus Digital",
  description: descricao,
  openGraph: { title: "Produtos — Naus Digital", description: descricao, images: IMAGEM_PARTILHA },
};

// Todos os produtos (a página inicial mostra só os 4 primeiros), em filas de 4
export default async function PaginaProdutos() {
  const conteudo = await obterConteudoSite();
  const bloco = conteudo.produtos;
  const produtos = listaProdutos(bloco);

  return (
    <>
      <Header />
      <main id="conteudo" className="flex-1">
        <section className="on-dark">
          <div className="container-x pb-24 pt-14 md:pb-36 md:pt-20">
            <CabecalhoPagina
              titulo={bloco?.titulo ?? "Produtos nossos."}
              texto={bloco ? textoSimples(bloco.texto) : "Soluções que já criámos e testámos, fáceis de adaptar à sua empresa."}
            />
            <p className="label mt-16 md:mt-24">
              {produtos.length} {produtos.length === 1 ? "produto" : "produtos"}
            </p>
            <div className="mt-5">
              <GrelhaProdutos produtos={produtos} />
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
