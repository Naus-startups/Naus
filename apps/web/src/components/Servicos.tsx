import type { ReactNode } from "react";
import Image from "next/image";
import CabecalhoSecao from "@/components/CabecalhoSecao";
import { textoSimples } from "@/lib/contentful/mappers";
import type { BlocoNaus, ImagemCms } from "@/lib/contentful/types";

type Servico = { titulo: string; descricao: string; icone: ReactNode; imagem?: ImagemCms | null };

const servicosPadrao: { titulo: string; descricao: string; icone: ReactNode }[] = [
  {
    titulo: "Aplicativos móveis e desktop",
    descricao: "Aplicações para iOS, Android, Windows e macOS, simples de usar e fáceis de manter.",
    icone: (
      <>
        <rect x="3" y="4" width="13" height="10" rx="1.5" />
        <path d="M7 18h5" />
        <rect x="15" y="8" width="6" height="12" rx="1.5" />
      </>
    ),
  },
  {
    titulo: "Websites e plataformas digitais",
    descricao: "Sites e plataformas rápidos, seguros e preparados para crescer com o negócio.",
    icone: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="1.5" />
        <path d="M3 9h18" />
      </>
    ),
  },
  {
    titulo: "Sistemas de gestão",
    descricao: "ERP, CRM e integrações à medida da forma como a sua empresa trabalha.",
    icone: <path d="M5 20V12M10 20V8M15 20V10M20 20V4" />,
  },
  {
    titulo: "Automação de processos",
    descricao: "Fluxos automáticos que eliminam tarefas repetitivas e reduzem erros. Bots e agentes de IA no WhatsApp que atendem, vendem e respondem. A qualquer hora.",
    icone: (
      <>
        <circle cx="6" cy="6" r="2.5" />
        <circle cx="18" cy="18" r="2.5" />
        <path d="M8.5 6H15a3 3 0 0 1 3 3v6.5M15.5 18H9a3 3 0 0 1-3-3V8.5" />
      </>
    ),
  },
];

// Contentful (etiqueta secaoServicos): título e texto do cabeçalho e, em "referências",
// uma entrada por serviço (título, texto e, opcionalmente, imagem para o ícone)
export default function Servicos({ conteudo }: { conteudo?: BlocoNaus }) {
  const servicosCms: Servico[] = (conteudo?.referencias ?? [])
    .filter((ref) => ref.titulo)
    .map((ref, i) => ({
      titulo: ref.titulo!,
      descricao: textoSimples(ref.texto),
      // Sem imagem, reaproveita os ícones atuais pela ordem
      icone: servicosPadrao[i % servicosPadrao.length].icone,
      imagem: ref.imagem,
    }));
  const servicos: Servico[] = servicosCms.length ? servicosCms : servicosPadrao;
  const textoCabecalho = textoSimples(conteudo?.texto);

  return (
    <section id="servicos" className="secao scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        {conteudo?.titulo ? (
          <CabecalhoSecao titulo={conteudo.titulo} texto={textoCabecalho} />
        ) : (
          <CabecalhoSecao
            titulo="Tudo o que o seu negócio precisa no digital."
            destaque="Sem intermediários."
            texto="Uma só equipa trata do design, do código e do suporte depois do lançamento."
          />
        )}

        <ul className="stagger mt-14 grid gap-5 md:mt-20 md:grid-cols-2">
          {servicos.map((s) => (
            <li key={s.titulo} className="reveal h-full">
              <a
                href="#contactos"
                data-assunto={s.titulo}
                className="tile group flex h-full flex-col p-8 md:p-10"
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-brand transition-colors duration-500 group-hover:bg-brand group-hover:text-white">
                  {s.imagem ? (
                    <Image src={s.imagem.url} alt="" width={26} height={26} className="h-[26px] w-[26px] object-contain" />
                  ) : (
                    <svg
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                      className="transition-transform duration-500 group-hover:scale-110"
                    >
                      {s.icone}
                    </svg>
                  )}
                </span>
                <h3 className="h-card mt-8">{s.titulo}</h3>
                <p className="mt-3 max-w-[40ch] text-[0.9375rem] leading-relaxed text-muted">{s.descricao}</p>
                <span className="link-acao mt-auto self-start pt-8">
                  Saber mais
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                    ›
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
