import AgendaMockup from "@/components/AgendaMockup";
import CabecalhoSecao from "@/components/CabecalhoSecao";

// Clientes B a D são provisórios: substituir pelos projetos reais e respetivas imagens.
const projetos = [
  { cliente: "Agenda+", categoria: "Sistema e aplicativo", ano: "2026", tom: "" },
  { cliente: "Cliente B", categoria: "Aplicativo", ano: "2026", tom: "bg-deep" },
  { cliente: "Cliente C", categoria: "Sistema", ano: "2025", tom: "bg-[#e8e9ee]" },
  { cliente: "Cliente D", categoria: "Automação", ano: "2025", tom: "bg-[#0a2a9e]" },
];

export default function Projetos() {
  return (
    <section id="projetos" className="secao scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        <CabecalhoSecao
          titulo="Trabalho recente."
          destaque="Feito com cuidado, do início ao fim."
          texto="Uma seleção de projetos para empresas de vários setores."
        />

        <div className="mt-16 grid gap-x-6 gap-y-14 md:mt-24 md:grid-cols-2">
          {projetos.map((projeto, i) => (
            <article key={projeto.cliente} className={`reveal group ${i % 2 === 1 ? "md:mt-32" : ""}`}>
              {/* Espaço reservado para a imagem do projeto */}
              <div className="overflow-hidden rounded-3xl">
                <div
                  className={`grid aspect-4/5 place-items-center ${projeto.tom} transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:group-hover:scale-[1.04]`}
                >
                  {projeto.cliente === "Agenda+" && <AgendaMockup />}
                </div>
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-medium tracking-tight">{projeto.cliente}</h3>
                <p className="label">
                  {projeto.categoria} · {projeto.ano}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
