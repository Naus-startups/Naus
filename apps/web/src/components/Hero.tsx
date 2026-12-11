import TextoRico from "@/components/TextoRico";
import type { BlocoNaus } from "@/lib/contentful/types";

// Contentful (etiqueta secoIncio): título → título principal, texto → parágrafo de apresentação
export default function Hero({ conteudo }: { conteudo?: BlocoNaus }) {
  return (
    <section id="inicio" className="scroll-mt-18">
      <div className="container-x pb-28 pt-20 md:pb-40 md:pt-32">
        <h1 className="intro h-display max-w-[16ch]">
          {conteudo?.titulo ?? "Levamos o seu negócio mais longe."}
        </h1>

        <div className="intro intro-3 mt-14 grid gap-10 md:mt-20 md:grid-cols-12">
          {conteudo?.texto ? (
            <TextoRico
              documento={conteudo.texto}
              className="max-w-md text-lg leading-relaxed text-muted md:col-span-5"
            />
          ) : (
            <p className="max-w-md text-lg leading-relaxed text-muted md:col-span-5">
              Apps, websites, sistemas e automação, criados por uma só equipa. Da
              primeira ideia ao crescimento, e muito além.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-6 md:col-span-7 md:justify-end">
            <a href="#contactos" className="btn btn-brand">
              Iniciar um projeto <span aria-hidden>→</span>
            </a>
            <a href="#projetos" className="link-line text-[0.9375rem] font-medium">
              Ver trabalho
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
