import Image from "next/image";
import BotaoVerMais from "@/components/BotaoVerMais";
import CabecalhoSecao from "@/components/CabecalhoSecao";
import ImagemCartao from "@/components/ImagemCartao";
import { textoSimples } from "@/lib/contentful/mappers";
import type { BlocoNaus, ImagemCms } from "@/lib/contentful/types";

type Produto = { id?: string; nome: string; descricao: string; plataformas?: string; logo?: string; imagem?: ImagemCms | null };

// Produto 2 e 3 são provisórios: substituir pelos produtos reais da Naus.
const produtosPadrao: Produto[] = [
  {
    nome: "Agenda+",
    descricao:
      "Sistema para o espaço gerir a agenda e os clientes, e aplicativo para os clientes marcarem em segundos.",
    plataformas: "Sistema · Aplicativo",
    logo: "/agenda-plus.png",
  },
  { nome: "Produto 2", descricao: "Breve descrição do produto e do problema que resolve." },
  { nome: "Produto 3", descricao: "Breve descrição do produto e do problema que resolve." },
];

// A página inicial mostra no máximo 4 produtos; "Ver mais" leva à lista completa em /produtos.
// A grelha tem tantas colunas quantos produtos, até 4 por fila.
const VISIVEIS = 4;
const COLUNAS: Record<number, string> = {
  1: "md:grid-cols-2",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};
const TAMANHOS: Record<number, string> = {
  2: "(min-width: 1472px) 620px, (min-width: 768px) 45vw, 100vw",
  3: "(min-width: 1472px) 400px, (min-width: 768px) 30vw, 100vw",
  4: "(min-width: 1472px) 300px, (min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw",
};

function CartaoProduto({ produto, colunas }: { produto: Produto; colunas: 2 | 3 | 4 }) {
  return (
    <a
      href="#contactos"
      className={`reveal group flex min-h-72 w-full flex-col rounded-3xl bg-white/[0.04] p-8 ring-1 ring-white/[0.08] ring-inset transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:bg-white/[0.07] hover:ring-brand-ink/50 motion-safe:hover:scale-[1.012]`}
    >
      {produto.imagem && (
        <div className="mb-8">
          <ImagemCartao
            imagem={produto.imagem}
            alt={produto.nome}
            formato="paisagem"
            fundo="bg-white/[0.04]"
            sizes={TAMANHOS[colunas]}
          />
        </div>
      )}
      {(produto.logo || produto.plataformas) && (
        <div className="flex items-center justify-between gap-4">
          {produto.logo && (
            <Image
              src={produto.logo}
              alt={`Logótipo ${produto.nome}`}
              width={56}
              height={56}
              className="rounded-[22%] transition-transform duration-500 group-hover:scale-105"
            />
          )}
          {produto.plataformas && <p className="label">{produto.plataformas}</p>}
        </div>
      )}
      <div className="mt-auto">
        {/* Selo "Novo", como a Apple faz por cima do nome dos produtos recentes */}
        {produto.nome === "Agenda+" && <p className="text-xs font-semibold text-brand-ink">Novo</p>}
        <h3 className="h-card mt-1">{produto.nome}</h3>
      </div>
      {produto.descricao && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{produto.descricao}</p>}
      <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-brand-ink">
        Pedir informações
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </span>
    </a>
  );
}

// Contentful (etiqueta secaoProdutos): em "referências", uma entrada por produto
// (título → nome, texto → descrição, "midia naus" → imagem do cartão)
export function listaProdutos(conteudo?: BlocoNaus): Produto[] {
  const produtosCms: Produto[] = (conteudo?.referencias ?? [])
    .filter((ref) => ref.titulo)
    .map((ref) => ({ id: ref.id, nome: ref.titulo!, descricao: textoSimples(ref.texto), imagem: ref.imagem }));
  return produtosCms.length ? produtosCms : produtosPadrao;
}

// Grelha usada na página inicial (até 4) e em /produtos (todos, em filas de 4)
export function GrelhaProdutos({ produtos }: { produtos: Produto[] }) {
  const colunas = produtos.length >= 4 ? 4 : produtos.length === 3 ? 3 : 2;
  return (
    <div className={`stagger grid gap-5 ${COLUNAS[Math.min(produtos.length, 4)]}`}>
      {produtos.map((produto) => (
        <CartaoProduto key={produto.id ?? produto.nome} produto={produto} colunas={colunas} />
      ))}
    </div>
  );
}

// Contentful (etiqueta secaoProdutos): título e texto do cabeçalho e a lista de produtos
export default function Produtos({ conteudo }: { conteudo?: BlocoNaus }) {
  const produtos = listaProdutos(conteudo).slice(0, VISIVEIS);

  return (
    <section id="produtos" className="secao on-dark scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        {conteudo?.titulo ? (
          <CabecalhoSecao titulo={conteudo.titulo} texto={textoSimples(conteudo.texto)} />
        ) : (
          <CabecalhoSecao
            titulo="Produtos nossos."
            destaque="Prontos a usar no seu negócio."
            texto="Soluções que já criámos e testámos, fáceis de adaptar à sua empresa."
          />
        )}

        <div className="mt-16 md:mt-24">
          <GrelhaProdutos produtos={produtos} />
        </div>

        <BotaoVerMais href="/produtos" />
      </div>
    </section>
  );
}
