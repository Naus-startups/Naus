import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Sobre from "@/components/Sobre";
import Servicos from "@/components/Servicos";
import Problema from "@/components/Problema";
import Solucao from "@/components/Solucao";
import ComoTrabalhamos from "@/components/ComoTrabalhamos";
import Produtos from "@/components/Produtos";
import Projetos from "@/components/Projetos";
import Contato from "@/components/Contato";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";
import { obterConteudoSite } from "@/lib/contentful/queries";

export default async function Home() {
  // Textos geridos no Contentful; cada secção mantém o texto atual se não houver conteúdo
  const conteudo = await obterConteudoSite();

  return (
    <>
      <Header />
      <main id="conteudo" className="flex-1">
        <Hero conteudo={conteudo.inicio} />
        <Problema />
        <Solucao />
        <Sobre conteudo={conteudo.sobre} />
        <Servicos conteudo={conteudo.servicos} />
        <ComoTrabalhamos />
        <Produtos conteudo={conteudo.produtos} />
        <Projetos conteudo={conteudo.projetos} />
        <Contato conteudo={conteudo.contactos} />
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
