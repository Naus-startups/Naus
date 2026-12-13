import AgendaMockup from "@/components/AgendaMockup";
import CabecalhoSecao from "@/components/CabecalhoSecao";
import BotaoVerMais from "@/components/BotaoVerMais";
import ImagemCartao from "@/components/ImagemCartao";
import { textoSimples } from "@/lib/contentful/mappers";
import type { BlocoNaus, ImagemCms } from "@/lib/contentful/types";

type Projeto = { cliente: string; categoria: string; ano: string; tom: string; imagem?: ImagemCms | null };

// Só projetos reais: acrescentar aqui (ou no Contentful) quando houver mais
const projetosPadrao: Projeto[] = [{ cliente: "Agenda+", categoria: "Sistema e aplicativo", ano: "2026", tom: "" }];

// Cores de fundo dos cartões vindos do Contentful, por ordem (o 1.º não tem, por causa do mockup do Agenda+)
const TONS = ["", "bg-deep", "bg-[#e8e9ee]", "bg-[#0a2a9e]"];

// A página inicial mostra até 4 projetos (duas filas); "Ver mais" leva à lista completa em /projetos
const VISIVEIS = 4;

// Contentful (etiqueta secaoProjetos): em "referências", uma entrada por projeto
// (título → cliente, texto → categoria, número → ano, imagem → capa)
export function listaProjetos(conteudo?: BlocoNaus): Projeto[] {
  const projetosCms: Projeto[] = (conteudo?.referencias ?? [])
    .filter((ref) => ref.titulo)
    .map((ref, i) => ({
      cliente: ref.titulo!,
      categoria: textoSimples(ref.texto),
      ano: ref.numero !== null ? String(ref.numero) : "",
      tom: TONS[i % TONS.length] || "bg-[#e8e9ee]",
      imagem: ref.imagem,
    }));
  return projetosCms.length ? projetosCms : projetosPadrao;
}

// Como o cartão é mostrado: sozinho a toda a largura, numa grelha de 2 colunas ou de 3 colunas
type Variante = "destaque" | "duas" | "tres";

// Largura ocupada em cada ecrã, para o Next.js escolher o ficheiro certo (o destaque vai até 64rem)
const TAMANHOS: Record<Variante, string> = {
  destaque: "(min-width: 1088px) 1024px, 100vw",
  duas: "(min-width: 1024px) 492px, (min-width: 768px) 45vw, 100vw",
  tres: "(min-width: 1472px) 430px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw",
};

// O mockup do Agenda+ foi desenhado para cartões grandes: reduz-se um pouco para caber em cada variante
const ZOOM_MOCKUP: Record<Variante, string> = {
  destaque: "[zoom:0.95] md:[zoom:1]",
  duas: "[zoom:0.95] md:[zoom:0.8] lg:[zoom:0.75] 2xl:[zoom:0.65]",
  tres: "[zoom:0.9] sm:[zoom:0.75] lg:[zoom:0.7] 2xl:[zoom:0.6]",
};

// Cartão de projeto: capa e, por baixo, cliente à esquerda e categoria · ano à direita.
// A capa mostra sempre a imagem inteira, sem cortes; o fundo do cartão preenche o espaço à volta.
// Não há página por projeto: o cartão leva aos contactos da própria página, com "Quero um projeto assim" sobre a capa.
export function CartaoProjeto({ projeto, variante = "duas" }: { projeto: Projeto; variante?: Variante }) {
  return (
    <a href="#contactos" data-assunto={`um projeto como ${projeto.cliente}`} className="reveal group block">
      <div className="relative">
        <ImagemCartao
          imagem={projeto.imagem}
          alt={projeto.cliente}
          formato={variante === "destaque" ? "destaque" : "quadro"}
          sizes={TAMANHOS[variante]}
          fundo={projeto.tom}
          inteira
        >
          {projeto.cliente === "Agenda+" && (
            <div className={ZOOM_MOCKUP[variante]}>
              <AgendaMockup />
            </div>
          )}
        </ImagemCartao>
        <span className="chrome absolute bottom-4 left-4 inline-flex translate-y-2 items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-ink opacity-0 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          Quero um projeto assim <span aria-hidden>›</span>
        </span>
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="h-card min-w-0 truncate">{projeto.cliente}</h3>
        <p className="label max-w-[55%] shrink-0 truncate">{[projeto.categoria, projeto.ano].filter(Boolean).join(" · ")}</p>
      </div>
    </a>
  );
}

// A grelha adapta-se ao número de projetos, sem mexer no código quando se acrescenta um no Contentful:
// 1 → destaque a toda a largura; 2 → duas colunas alinhadas; 3 → três colunas;
// 4 ou mais → duas colunas em desnível na página inicial, três colunas em /projetos.
export function GrelhaProjetos({ projetos, pagina = false }: { projetos: Projeto[]; pagina?: boolean }) {
  const chave = (p: Projeto, i: number) => `${p.cliente}-${i}`;

  if (projetos.length === 1) {
    return (
      <div className="mx-auto max-w-5xl">
        <CartaoProjeto projeto={projetos[0]} variante="destaque" />
      </div>
    );
  }

  if (projetos.length === 2) {
    return (
      <div className="mx-auto grid max-w-5xl gap-x-10 gap-y-14 md:grid-cols-2">
        {projetos.map((p, i) => (
          <CartaoProjeto key={chave(p, i)} projeto={p} variante="duas" />
        ))}
      </div>
    );
  }

  if (projetos.length === 3 || pagina) {
    return (
      <div className={`grid gap-x-5 gap-y-12 sm:grid-cols-2 ${projetos.length === 3 ? "md:grid-cols-3" : "lg:grid-cols-3"}`}>
        {projetos.map((p, i) => (
          <CartaoProjeto key={chave(p, i)} projeto={p} variante="tres" />
        ))}
      </div>
    );
  }

  // Modelo original da página inicial: duas colunas em desnível, um pouco mais estreitas
  return (
    <div className="mx-auto grid max-w-5xl gap-x-10 gap-y-14 md:grid-cols-2">
      {projetos.map((p, i) => (
        <div key={chave(p, i)} className={i % 2 === 1 ? "md:mt-24" : ""}>
          <CartaoProjeto projeto={p} variante="duas" />
        </div>
      ))}
    </div>
  );
}

// Contentful (etiqueta secaoProjetos): título e texto do cabeçalho e a lista de projetos
export default function Projetos({ conteudo }: { conteudo?: BlocoNaus }) {
  const todos = listaProjetos(conteudo);
  const projetos = todos.slice(0, VISIVEIS);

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

        {/* Três colunas pedem a largura toda; as outras disposições ficam um pouco mais estreitas */}
        <div className={`mx-auto mt-16 md:mt-24 ${projetos.length === 3 ? "" : "max-w-5xl"}`}>
          <GrelhaProjetos projetos={projetos} />
          {/* Só quando há mais projetos do que os que cabem aqui */}
          {todos.length > VISIVEIS && <BotaoVerMais href="/projetos" />}
        </div>
      </div>
    </section>
  );
}
