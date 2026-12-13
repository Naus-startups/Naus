import CabecalhoSecao from "@/components/CabecalhoSecao";

// Uma resposta por cada problema de Problema.tsx, pela mesma ordem.
// "assunto" preenche o formulário de contacto ao clicar.
const solucoes = [
  {
    titulo: "Um site que trabalha por si.",
    texto: "Rápido, fácil de encontrar no Google e pronto a receber pedidos a qualquer hora.",
    assunto: "Websites e plataformas digitais",
  },
  {
    titulo: "Marcações em segundos, sem enganos.",
    texto: "Com o Agenda+, os clientes marcam sozinhos pelo aplicativo e o espaço vê a agenda toda num só sítio.",
    assunto: "Agenda+",
  },
  {
    titulo: "Processos que correm sozinhos.",
    texto: "Bots no WhatsApp que atendem e recebem encomendas sozinhos. E sistemas que tiram o trabalho repetido das mãos da equipa.",
    assunto: "Automação de processos",
  },
];

export default function Solucao() {
  return (
    <section id="solucao" className="secao scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        <CabecalhoSecao
          titulo="Cada um destes problemas tem solução."
          destaque="E nós construímo-la consigo."
          texto="Ferramentas simples, feitas à medida do seu negócio, que se pagam com o tempo que poupa."
        />

        <ul className="stagger mt-16 grid gap-5 md:mt-24 md:grid-cols-3">
          {solucoes.map((s) => (
            <li key={s.titulo} className="reveal h-full">
              <a href="#contactos" data-assunto={s.assunto} className="tile group flex h-full min-h-64 flex-col p-8 md:p-10">
                <h3 className="h-card">{s.titulo}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{s.texto}</p>
                <span className="link-acao mt-auto self-start pt-8">
                  Quero resolver isto
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                    ›
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
