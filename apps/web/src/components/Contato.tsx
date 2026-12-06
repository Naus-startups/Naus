export default function Contato() {
  return (
    <section id="contato" className="scroll-mt-20 bg-brand text-white dark:text-background">
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight">
          Pronto para zarpar?
        </h2>
        <p className="mx-auto mt-4 max-w-xl opacity-80">
          Conte para a gente sobre o seu projeto e receba uma proposta sem
          compromisso.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a
            href="https://wa.me/5500000000000"
            className="rounded-full bg-accent px-6 py-3 font-semibold text-[#07131f] transition-opacity hover:opacity-90"
          >
            Chamar no WhatsApp
          </a>
          <a
            href="mailto:contato@nausdigital.com.br"
            className="rounded-full border border-current px-6 py-3 font-semibold transition-opacity hover:opacity-80"
          >
            contato@nausdigital.com.br
          </a>
        </div>
      </div>
    </section>
  );
}
