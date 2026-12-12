import CabecalhoSecao from "@/components/CabecalhoSecao";

// As dores que mais ouvimos das empresas. A ordem é a mesma das respostas em Solucao.tsx.
// "assunto" preenche o formulário de contacto ao clicar (o mesmo da solução correspondente).
const problemas = [
  {
    titulo: "Os clientes procuram-no online e não o encontram.",
    texto: "Sem site, ou com um site lento e desatualizado, quem procura acaba na concorrência.",
    assunto: "Websites e plataformas digitais",
  },
  {
    titulo: "A agenda vive num caderno e no WhatsApp.",
    texto: "Marcações duplicadas, clientes que faltam e horas perdidas a confirmar tudo à mão.",
    assunto: "Agenda+",
  },
  {
    titulo: "A equipa perde horas em tarefas repetidas.",
    texto: "Folhas de Excel, dados copiados de um lado para o outro e erros que custam dinheiro todos os meses.",
    assunto: "Automação de processos",
  },
];

// Secção escura logo a seguir ao início: o visitante revê-se no problema antes de ver a solução
export default function Problema() {
  return (
    <section id="problema" className="secao on-dark scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        <CabecalhoSecao
          titulo="Todos os dias, o seu negócio perde tempo e clientes."
          destaque="Muitas vezes sem dar por isso."
          texto="Estes são os problemas que mais ouvimos das empresas que nos procuram."
        />

        <ul className="stagger mt-16 grid gap-5 md:mt-24 md:grid-cols-3">
          {problemas.map((p) => (
            <li key={p.titulo} className="reveal h-full">
              {/* Mesmo cartão escuro de Produtos: clareia e cresce ao passar o rato, e a seta desliza */}
              <a
                href="#contactos"
                data-assunto={p.assunto}
                className="group flex h-full min-h-64 flex-col rounded-3xl bg-white/[0.04] p-8 ring-1 ring-white/[0.08] ring-inset transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:bg-white/[0.07] hover:ring-brand-ink/50 motion-safe:hover:scale-[1.012] md:p-10"
              >
                <h3 className="h-card mt-auto">{p.titulo}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{p.texto}</p>
                <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-brand-ink">
                  Resolver isto
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                    →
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
