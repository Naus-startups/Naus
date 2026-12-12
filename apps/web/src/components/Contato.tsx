import RedesSociais, { WHATSAPP, WHATSAPP_ICONE } from "@/components/RedesSociais";
import TextoRico from "@/components/TextoRico";
import type { BlocoNaus } from "@/lib/contentful/types";

export const EMAIL = "naus.digital.ao@gmail.com";

// Contentful (etiqueta secaoContactos): título e texto. Email e WhatsApp continuam no código.
export default function Contato({ conteudo }: { conteudo?: BlocoNaus }) {
  return (
    <section id="contactos" className="secao on-tile scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        {/* Chamada final em azul da marca: o último empurrão para o cliente falar connosco */}
        <div className="on-brand reveal relative overflow-hidden rounded-[2rem] bg-[radial-gradient(120%_120%_at_100%_0%,#3a63ff_0%,var(--brand)_45%,#0033cc_100%)] p-8 shadow-[0_30px_60px_-30px_rgba(1,65,251,0.55)] md:p-16">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-6">
              <h2 className="h-section max-w-[14ch]">
                {conteudo?.titulo ?? "Tem um projeto em mente?"}
              </h2>
              {conteudo?.texto ? (
                <TextoRico documento={conteudo.texto} className="text-intro mt-5 max-w-[36ch]" />
              ) : (
                <p className="text-intro mt-5 max-w-[36ch]">
                  Conte-nos o que precisa e falamos consigo.
                </p>
              )}
              <RedesSociais className="mt-10" />
            </div>

            <div className="grid gap-4 lg:col-span-6">
              <a
                href={`mailto:${EMAIL}`}
                className="group flex items-center justify-between gap-4 rounded-2xl bg-white/10 p-6 transition-colors duration-300 hover:bg-white hover:text-brand"
              >
                <span className="min-w-0">
                  <span className="block text-sm text-muted transition-colors group-hover:text-brand/70">
                    Email
                  </span>
                  <span className="mt-1 block truncate text-lg font-medium md:text-xl">{EMAIL}</span>
                </span>
                <span aria-hidden className="text-xl transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </a>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 rounded-2xl bg-white/10 p-6 transition-colors duration-300 hover:bg-[#25d366] hover:text-white"
              >
                <span className="flex items-center gap-4">
                  {/* Ícone com ondas a pulsar, como uma chamada a entrar */}
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center">
                    <span aria-hidden className="onda absolute inset-0 rounded-full bg-[#25d366]" />
                    <span aria-hidden className="onda onda-2 absolute inset-0 rounded-full bg-[#25d366]" />
                    <span className="relative grid h-12 w-12 place-items-center rounded-full bg-[#25d366] text-white transition-transform duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-[#25d366]">
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden className="balanco">
                        <path d={WHATSAPP_ICONE} />
                      </svg>
                    </span>
                  </span>
                  <span>
                    <span className="block text-sm text-muted transition-colors group-hover:text-white/80">
                      WhatsApp
                    </span>
                    <span className="mt-1 block text-lg font-medium md:text-xl">Falar agora</span>
                  </span>
                </span>
                <span aria-hidden className="text-xl transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
