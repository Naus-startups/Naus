import Image from "next/image";
import CabecalhoSecao from "@/components/CabecalhoSecao";

// Produto 2 e 3 são provisórios: substituir pelos produtos reais da Naus.
const produtos: { nome: string; descricao: string; plataformas?: string; logo?: string }[] = [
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

export default function Produtos() {
  return (
    <section id="produtos" className="secao on-dark scroll-mt-18">
      <div className="container-x py-24 md:py-36">
        <CabecalhoSecao
          titulo="Produtos nossos."
          destaque="Prontos a usar no seu negócio."
          texto="Soluções que já criámos e testámos, fáceis de adaptar à sua empresa."
        />

        <div className="mt-16 grid gap-5 md:mt-24 md:grid-cols-3">
          {produtos.map((produto) => (
            <a
              key={produto.nome}
              href="#contactos"
              className="reveal group flex min-h-72 flex-col rounded-3xl bg-white/[0.04] p-8 transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:bg-white/[0.08] motion-safe:hover:-translate-y-1.5"
            >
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
              <h3 className="mt-auto text-3xl font-medium tracking-tight">{produto.nome}</h3>
              <p className="mt-3 text-muted">{produto.descricao}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-brand-ink">
                Pedir informações
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
