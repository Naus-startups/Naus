const numeros = [
  { valor: "+50", rotulo: "projetos entregues" },
  { valor: "+30", rotulo: "clientes atendidos" },
  { valor: "100%", rotulo: "foco em resultado" },
];

export default function Sobre() {
  return (
    <section id="sobre" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-20">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Sobre a Naus</h2>
          <p className="mt-4 text-muted">
            Assim como as naus que desbravaram oceanos, ajudamos empresas a
            explorar novos caminhos no mundo digital. Unimos estratégia, design
            e tecnologia para entregar soluções que geram resultados reais.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-4">
          {numeros.map((item) => (
            <div key={item.rotulo} className="rounded-2xl border border-border bg-card p-4 text-center">
              <dt className="text-3xl font-extrabold text-brand">{item.valor}</dt>
              <dd className="mt-1 text-xs text-muted">{item.rotulo}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
