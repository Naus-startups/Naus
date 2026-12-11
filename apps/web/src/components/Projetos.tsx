import AgendaMockup from "@/components/AgendaMockup";
import CabecalhoSecao from "@/components/CabecalhoSecao";
import GrelhaVerMais from "@/components/GrelhaVerMais";
import ImagemCartao from "@/components/ImagemCartao";
import { textoSimples } from "@/lib/contentful/mappers";
import type { BlocoNaus, ImagemCms } from "@/lib/contentful/types";

type Projeto = { cliente: string; categoria: string; ano: string; tom: string; imagem?: ImagemCms | null };

// Clientes B a D são provisórios: substituir pelos projetos reais e respetivas imagens.
const projetosPadrao: Projeto[] = [
  { cliente: "Agenda+", categoria: "Sistema e aplicativo", ano: "2026", tom: "" },
  { cliente: "Cliente B", categoria: "Aplicativo", ano: "2026", tom: "bg-deep" },
  { cliente: "Cliente C", categoria: "Sistema", ano: "2025", tom: "bg-[#e8e9ee]" },
  { cliente: "Cliente D", categoria: "Automação", ano: "2025", tom: "bg-[#0a2a9e]" },
];

// Mostra até 4 projetos (duas filas); os restantes aparecem em "Ver mais"
const VISIVEIS = 4;

// Contentful (etiqueta secaoProjetos): título e texto do cabeçalho e, em "referências",
// uma entrada por projeto (título → cliente, texto → categoria, número → ano, imagem → capa)
export default function Projetos({ conteudo }: { conteudo?: BlocoNaus }) {
  const projetosCms: Projeto[] = (conteudo?.referencias ?? [])
    .filter((ref) => ref.titulo)
    .map((ref, i) => ({
      cliente: ref.titulo!,
      categoria: textoSimples(ref.texto),
      ano: ref.numero !== null ? String(ref.numero) : "",
      // Mesmas cores de fundo dos cartões atuais (o 1.º não tem, por causa do mockup do Agenda+)
      tom: projetosPadrao[i % projetosPadrao.length].tom || "bg-[#e8e9ee]",
      imagem: ref.imagem,
    }));
  const projetos = projetosCms.length ? projetosCms : projetosPadrao;

  return (
    <section id="projetos" className="secao scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        {conteudo?.titulo ? (
          <CabecalhoSecao titulo={conteudo.titulo} texto={textoSimples(conteudo.texto)} />
        ) : (
          <CabecalhoSecao
            titulo="Trabalho recente."
            destaque="Feito com cuidado, do início ao fim."
            texto="Uma seleção de projetos para empresas de vários setores."
          />
        )}

        {/* Modelo original: duas colunas em desnível, um pouco mais estreitas */}
        <div className="mx-auto mt-16 max-w-5xl md:mt-24">
          <GrelhaVerMais limite={VISIVEIS} className="grid gap-x-10 gap-y-14 md:grid-cols-2">
            {projetos.map((projeto, i) => (
              <article key={`${projeto.cliente}-${i}`} className={`reveal group ${i % 2 === 1 ? "md:mt-24" : ""}`}>
                <ImagemCartao
                  imagem={projeto.imagem}
                  alt={projeto.cliente}
                  formato="retrato"
                  sizes="(min-width: 1024px) 492px, (min-width: 768px) 45vw, 100vw"
                  fundo={projeto.tom}
                >
                  {projeto.cliente === "Agenda+" && (
                    // O mockup foi desenhado para cartões maiores: fica um pouco reduzido para caber
                    <div className="[zoom:0.95] md:[zoom:0.85] lg:[zoom:0.8]">
                      <AgendaMockup />
                    </div>
                  )}
                </ImagemCartao>
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h3 className="min-w-0 truncate text-xl font-medium tracking-tight">{projeto.cliente}</h3>
                  <p className="label max-w-[55%] shrink-0 truncate">{[projeto.categoria, projeto.ano].filter(Boolean).join(" · ")}</p>
                </div>
              </article>
            ))}
          </GrelhaVerMais>
        </div>
      </div>
    </section>
  );
}
