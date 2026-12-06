// Confirmar estes números antes de publicar.
const numeros = [
  { valor: "50", sufixo: "+", rotulo: "Projetos entregues" },
  { valor: "30", sufixo: "+", rotulo: "Clientes" },
];

export default function Sobre() {
  return (
    <section id="sobre" className="scroll-mt-18">
      <div className="container-x grid gap-14 py-24 md:grid-cols-12 md:items-center md:gap-10 md:py-36">
        <div className="md:col-span-7">
          <h2 className="reveal h-section max-w-[18ch]">
            Pequenos por escolha.{" "}
            <span className="text-muted">Exigentes por natureza.</span>
          </h2>
          <p className="reveal mt-8 max-w-[44ch] text-lg leading-relaxed text-muted md:text-xl">
            Designers e programadores lado a lado, com poucos projetos de cada vez.
            Quem fala consigo é quem faz o trabalho.
          </p>
        </div>

        <dl className="reveal grid grid-cols-2 gap-4 md:col-span-5 md:gap-5">
          {numeros.map((item) => (
            <div key={item.rotulo} className="cartao flex aspect-square flex-col justify-between p-6 md:p-8">
              <dt className="label">{item.rotulo}</dt>
              <dd className="h-display tabular-nums">
                {item.valor}
                {item.sufixo}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
