import FormularioWhatsApp from "@/components/FormularioWhatsApp";
import RedesSociais, { LOCALIZACAO, TELEFONE } from "@/components/RedesSociais";
import TextoRico from "@/components/TextoRico";
import type { BlocoNaus } from "@/lib/contentful/types";

// Contentful (etiqueta secaoContactos): título e texto. Email e WhatsApp continuam no código.
export default function Contato({ conteudo }: { conteudo?: BlocoNaus }) {
  return (
    <section id="contactos" className="secao on-tile scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        {/* Chamada final em azul da marca: o último empurrão para o cliente falar connosco */}
        <div className="on-brand reveal relative overflow-hidden rounded-[2rem] bg-[radial-gradient(120%_120%_at_100%_0%,#3a63ff_0%,var(--brand)_45%,#0033cc_100%)] p-8 shadow-[0_30px_60px_-30px_rgba(1,65,251,0.55)] md:p-16">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-5">
              <h2 className="h-section max-w-[14ch]">
                {conteudo?.titulo ?? "Tem um projeto em mente?"}
              </h2>
              {conteudo?.texto ? (
                <TextoRico documento={conteudo.texto} className="text-intro mt-5 max-w-[36ch]" />
              ) : (
                <p className="text-intro mt-5 max-w-[36ch]">
                  Conte-nos o que precisa. A mensagem chega-nos pelo WhatsApp e respondemos o mais depressa possível.
                </p>
              )}
              {(TELEFONE || LOCALIZACAO) && (
                <p className="text-intro mt-6">
                  {TELEFONE && (
                    <a href={`tel:${TELEFONE.replace(/\s/g, "")}`} className="underline underline-offset-4 hover:text-white">
                      {TELEFONE}
                    </a>
                  )}
                  {TELEFONE && LOCALIZACAO && " · "}
                  {LOCALIZACAO}
                </p>
              )}
              <RedesSociais className="mt-10" />
            </div>

            <div className="lg:col-span-7">
              <FormularioWhatsApp />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
