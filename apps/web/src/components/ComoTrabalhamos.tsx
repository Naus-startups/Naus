import CabecalhoSecao from "@/components/CabecalhoSecao";

const passos = [
  {
    titulo: "Conversamos",
    texto: "Conta-nos o que precisa. Ouvimos, fazemos perguntas e percebemos o seu negócio.",
  },
  {
    titulo: "Propomos",
    texto: "Recebe uma proposta clara, com o que vamos fazer, o prazo e o preço. Sem surpresas.",
  },
  {
    titulo: "Construímos e acompanhamos",
    texto: "Mostramos o progresso ao longo do caminho e continuamos consigo depois do lançamento.",
  },
];

export default function ComoTrabalhamos() {
  return (
    <section id="como-trabalhamos" className="on-tile scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        <CabecalhoSecao
          titulo="Do primeiro contacto ao lançamento."
          destaque="Em três passos."
          texto="Um processo simples, para saber sempre em que ponto está o seu projeto."
        />

        <ol className="stagger mt-16 grid gap-5 md:mt-24 md:grid-cols-3">
          {passos.map((passo, i) => (
            <li key={passo.titulo} className="reveal h-full">
              <a href="#contactos" className="cartao group flex h-full min-h-64 flex-col p-8 md:p-10">
                <span aria-hidden className="h-display tabular-nums text-brand-ink!">
                  {i + 1}
                </span>
                <h3 className="h-card mt-auto pt-10">{passo.titulo}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{passo.texto}</p>
                <span className="link-acao mt-8 self-start">
                  Começar
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                    ›
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
