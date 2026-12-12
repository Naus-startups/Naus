import Link from "next/link";
import AgendaMockup from "@/components/AgendaMockup";
import CabecalhoSecao from "@/components/CabecalhoSecao";
import BotaoVerMais from "@/components/BotaoVerMais";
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
      // Mesmas cores de fundo dos cartões atuais (o 1.º não tem, por causa do mockup do Agenda+)
      tom: projetosPadrao[i % projetosPadrao.length].tom || "bg-[#e8e9ee]",
      imagem: ref.imagem,
    }));
  return projetosCms.length ? projetosCms : projetosPadrao;
}

// Cartão de projeto: capa e, por baixo, cliente à esquerda e categoria · ano à direita.
// "compacto" é para a grelha de 3 colunas de /projetos (cartões mais estreitos).
// Não há página por projeto: o cartão leva aos contactos, com "Quero um projeto assim" sobre a capa.
export function CartaoProjeto({ projeto, compacto = false }: { projeto: Projeto; compacto?: boolean }) {
  return (
    <Link href="/#contactos" className="reveal group block">
      <div className="relative">
        <ImagemCartao
          imagem={projeto.imagem}
          alt={projeto.cliente}
          formato="retrato"
          sizes={
            compacto
              ? "(min-width: 1472px) 430px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
              : "(min-width: 1024px) 492px, (min-width: 768px) 45vw, 100vw"
          }
          fundo={projeto.tom}
        >
          {projeto.cliente === "Agenda+" && (
            // O mockup foi desenhado para cartões maiores: fica um pouco reduzido para caber
            <div className={compacto ? "[zoom:0.9] sm:[zoom:0.75] lg:[zoom:0.7]" : "[zoom:0.95] md:[zoom:0.85] lg:[zoom:0.8]"}>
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
    </Link>
  );
}

// Contentful (etiqueta secaoProjetos): título e texto do cabeçalho e a lista de projetos
export default function Projetos({ conteudo }: { conteudo?: BlocoNaus }) {
  const projetos = listaProjetos(conteudo).slice(0, VISIVEIS);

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
          <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
            {projetos.map((projeto, i) => (
              <div key={`${projeto.cliente}-${i}`} className={i % 2 === 1 ? "md:mt-24" : ""}>
                <CartaoProjeto projeto={projeto} />
              </div>
            ))}
          </div>
          <BotaoVerMais href="/projetos" />
        </div>
      </div>
    </section>
  );
}
