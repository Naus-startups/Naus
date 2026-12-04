export default function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:py-32">
      <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">
        Agência digital
      </p>
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
        Levamos a sua empresa a novos mares no digital.
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-muted">
        Sites, marketing e tecnologia sob medida para quem quer crescer com
        rumo certo.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <a
          href="#contato"
          className="rounded-full bg-brand px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90 dark:text-background"
        >
          Solicitar orçamento
        </a>
        <a
          href="#servicos"
          className="rounded-full border border-border px-6 py-3 font-semibold transition-colors hover:bg-card"
        >
          Ver serviços
        </a>
      </div>
    </section>
  );
}
