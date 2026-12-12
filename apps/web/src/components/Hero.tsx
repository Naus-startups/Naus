import TextoRico from "@/components/TextoRico";
import type { BlocoNaus } from "@/lib/contentful/types";

// As duas últimas palavras do título levam o gradiente da marca (ex.: "mais longe.")
function Titulo({ texto }: { texto: string }) {
  const palavras = texto.trim().split(/\s+/);
  if (palavras.length < 4) return <>{texto}</>;
  return (
    <>
      {palavras.slice(0, -2).join(" ")} <span className="texto-gradiente">{palavras.slice(-2).join(" ")}</span>
    </>
  );
}

// Contentful (etiqueta secoIncio): título → título principal, texto → parágrafo de apresentação
export default function Hero({ conteudo }: { conteudo?: BlocoNaus }) {
  return (
    <section id="inicio" className="brilho scroll-mt-18">
      <div className="container-x pb-28 pt-20 md:pb-40 md:pt-32">
        <h1 className="intro h-display max-w-[16ch]">
          <Titulo texto={conteudo?.titulo ?? "Levamos o seu negócio mais longe."} />
        </h1>

        <div className="intro intro-3 mt-14 grid gap-10 md:mt-20 md:grid-cols-12">
          {conteudo?.texto ? (
            <TextoRico
              documento={conteudo.texto}
              className="text-intro max-w-md md:col-span-5"
            />
          ) : (
            <p className="text-intro max-w-md md:col-span-5">
              Apps, websites, sistemas e automação, criados por uma só equipa. Da
              primeira ideia ao crescimento, e muito além.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-6 md:col-span-7 md:justify-end">
            <a href="#contactos" className="btn btn-brand">
              Iniciar um projeto <span aria-hidden>→</span>
            </a>
            <a href="#projetos" className="link-acao group">
              Ver trabalho
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                ›
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
