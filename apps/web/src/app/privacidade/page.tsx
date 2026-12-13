import type { Metadata } from "next";
import { IMAGEM_PARTILHA } from "@/lib/site";
import type { ReactNode } from "react";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { EMAIL } from "@/components/RedesSociais";

// RASCUNHO para revisão. Só nomeia fornecedores confirmados no código (Vercel Web Analytics e WhatsApp/Meta).
// Por confirmar antes de publicar: o alojamento do site e da API, a base de dados, o fornecedor de IA em produção,
// o prazo de retenção (CHAT_RETENCAO_DIAS na API), a data de atualização e a revisão jurídica.
// O NestJS Observe está desligado (OBSERVE_ENABLED); se for ligado, tem de passar a constar aqui.
// O módulo WhatsApp da API ainda não está em produção: ver docs/whatsapp-tratamento-dados.md.
const descricao = "Como a Naus Digital trata os dados pessoais de quem visita o site e fala connosco.";

export const metadata: Metadata = {
  title: "Política de Privacidade — Naus Digital",
  description: descricao,
  openGraph: { title: "Política de Privacidade — Naus Digital", description: descricao, images: IMAGEM_PARTILHA },
};

const secoes: { titulo: string; texto: ReactNode }[] = [
  {
    titulo: "Quem somos",
    texto: (
      <p>
        O site é da Naus Digital, responsável pelo tratamento dos dados pessoais aqui descritos. Para qualquer questão
        sobre privacidade, escreva para{" "}
        <a href={`mailto:${EMAIL}`} className="text-brand-ink underline underline-offset-4">
          {EMAIL}
        </a>
        .
      </p>
    ),
  },
  {
    titulo: "Que dados recolhemos",
    texto: (
      <ul className="list-disc space-y-3 pl-5 marker:text-muted">
        <li>
          <strong className="font-semibold">Formulário de contacto.</strong> O nome, o email e o pedido que escreve não
          ficam guardados no site: são juntos numa mensagem que é aberta no WhatsApp, e só nos chegam se a enviar.
        </li>
        <li>
          <strong className="font-semibold">Assistente do site (chat).</strong> Guardamos as perguntas, as respostas, a
          página onde a conversa começou e as datas. As perguntas e a conversa anterior são enviadas a um serviço
          externo de inteligência artificial, que gera as respostas. A nossa equipa pode consultar as conversas num
          painel interno, protegido por palavra-passe. Não partilhe dados sensíveis no chat.
        </li>
        <li>
          <strong className="font-semibold">WhatsApp, email e redes sociais.</strong> Quando nos contacta por estes
          meios, recebemos os dados que nos envia (como o nome, o número e a mensagem).
        </li>
        <li>
          <strong className="font-semibold">Estatísticas de visitas.</strong> Usamos o Vercel Web Analytics para contar
          visitas e páginas vistas de forma agregada. Não usa cookies nem identifica quem visita.
        </li>
      </ul>
    ),
  },
  {
    titulo: "Para que usamos os dados",
    texto: (
      <p>
        Apenas para responder aos seus pedidos, preparar propostas, prestar os serviços contratados e perceber como o
        site é usado. Não vendemos dados pessoais nem os usamos para publicidade.
      </p>
    ),
  },
  {
    titulo: "Com quem partilhamos",
    texto: (
      <p>
        Com os fornecedores que nos ajudam a ter o site a funcionar: o alojamento do site e do assistente, a base de
        dados onde ficam as conversas do chat, o serviço de inteligência artificial que gera as respostas, a Vercel
        (estatísticas de visitas) e o WhatsApp (Meta). Cada um trata os dados apenas para nos prestar esse serviço.
        Alguns destes fornecedores podem estar fora de Angola.
      </p>
    ),
  },
  {
    titulo: "Durante quanto tempo",
    texto: (
      // [prazo a definir] tem de corresponder a CHAT_RETENCAO_DIAS na API
      <p>
        Guardamos os dados apenas o tempo necessário para os fins acima. As conversas do chat são apagadas ao fim de
        [prazo a definir].
      </p>
    ),
  },
  {
    titulo: "No seu navegador",
    texto: (
      <p>
        Para a conversa do chat continuar ao mudar de página, o navegador guarda-a no armazenamento da sessão. Esses
        dados apagam-se quando fecha o separador.
      </p>
    ),
  },
  {
    titulo: "Os seus direitos",
    texto: (
      <p>
        Pode pedir para aceder, corrigir ou apagar os seus dados, ou opor-se ao seu tratamento, escrevendo para{" "}
        <a href={`mailto:${EMAIL}`} className="text-brand-ink underline underline-offset-4">
          {EMAIL}
        </a>
        .
      </p>
    ),
  },
  {
    titulo: "Alterações",
    texto: <p>Se esta política mudar, publicamos a nova versão nesta página, com a data de atualização.</p>,
  },
];

export default function PaginaPrivacidade() {
  return (
    <>
      <Header />
      <main id="conteudo" className="flex-1">
        <section>
          <div className="container-x pb-24 pt-14 md:pb-36 md:pt-20">
            <CabecalhoPagina titulo="Política de Privacidade" texto={descricao} />
            <p className="label mt-6">Última atualização: [data a definir]</p>
            <div className="mt-16 max-w-[68ch] space-y-12 text-[1.0625rem] leading-relaxed md:mt-24">
              {secoes.map((s) => (
                <div key={s.titulo}>
                  <h2 className="h-card">{s.titulo}</h2>
                  <div className="mt-4 text-muted">{s.texto}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
