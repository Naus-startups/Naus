const servicos = [
  {
    titulo: "Sites e landing pages",
    descricao: "Sites rápidos, responsivos e otimizados para o Google.",
  },
  {
    titulo: "Marketing digital",
    descricao: "Tráfego pago, redes sociais e estratégias que geram clientes.",
  },
  {
    titulo: "Identidade visual",
    descricao: "Logo, cores e linguagem visual que fazem sua marca ser lembrada.",
  },
  {
    titulo: "Sistemas sob medida",
    descricao: "Automações e aplicações web para otimizar o seu negócio.",
  },
];

export default function Servicos() {
  return (
    <section id="servicos" className="scroll-mt-20 border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-extrabold tracking-tight">Serviços</h2>
        <p className="mt-2 text-muted">O que podemos fazer pela sua empresa.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {servicos.map((servico) => (
            <div
              key={servico.titulo}
              className="rounded-2xl border border-border bg-background p-6"
            >
              <div className="mb-4 h-1 w-10 rounded-full bg-accent" />
              <h3 className="font-bold">{servico.titulo}</h3>
              <p className="mt-2 text-sm text-muted">{servico.descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
