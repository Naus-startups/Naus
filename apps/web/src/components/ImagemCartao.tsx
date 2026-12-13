import Image from "next/image";
import type { ReactNode } from "react";
import type { ImagemCms } from "@/lib/contentful/types";

// Imagem dos cartões de Produtos e Projetos, vinda dos Assets do Contentful (campo "midia naus").
// O contentor fixa a proporção, para os cartões de uma grelha ficarem alinhados.
// Por defeito corta o que sobra (cover, ao centro); com "inteira" mostra a imagem toda (contain),
// sem cortar nem deformar, e o fundo do cartão preenche o espaço à volta.
const FORMATOS = {
  quadro: "aspect-4/3 rounded-3xl", // Projetos em grelha
  destaque: "rounded-3xl", // Projeto sozinho: a proporção vem da própria imagem
  paisagem: "aspect-16/10 rounded-2xl", // Produtos
} as const;

// Limites da proporção do cartão de destaque, para uma imagem muito alta ou muito larga não o desfigurar
const PROPORCAO_MIN = 4 / 3;
const PROPORCAO_MAX = 21 / 9;

type Props = {
  imagem?: ImagemCms | null;
  alt: string;
  formato: keyof typeof FORMATOS;
  /** Largura ocupada em cada ecrã, para o Next.js escolher o tamanho certo do ficheiro */
  sizes: string;
  /** Cor de fundo do cartão: aparece sem imagem e por trás de imagens transparentes */
  fundo?: string;
  /** Mostra a imagem completa em vez de a cortar para encher o cartão */
  inteira?: boolean;
  /** Conteúdo mostrado quando não há imagem */
  children?: ReactNode;
};

// Só ficheiros de imagem: vídeos e PDF do Contentful vêm de outros domínios e não são imagens
function imagemValida(imagem: ImagemCms | null | undefined): imagem is ImagemCms {
  return !!imagem?.url.startsWith("https://images.ctfassets.net/") && (!imagem.tipo || imagem.tipo.startsWith("image/"));
}

export default function ImagemCartao({ imagem, alt, formato, sizes, fundo = "", inteira = false, children }: Props) {
  const valida = imagemValida(imagem);

  // Destaque: com imagem, usa a proporção dela (dentro dos limites); sem imagem, 4:5 no telemóvel e 16:9 a partir do tablet
  let proporcao: number | undefined;
  let aspecto = "";
  if (formato === "destaque") {
    if (valida && imagem.largura && imagem.altura) {
      proporcao = Math.min(PROPORCAO_MAX, Math.max(PROPORCAO_MIN, imagem.largura / imagem.altura));
    } else {
      aspecto = valida ? "aspect-16/9" : "aspect-4/5 md:aspect-16/9";
    }
  }

  return (
    <div
      className={`relative w-full overflow-hidden ${FORMATOS[formato]} ${aspecto} ${fundo}`}
      style={proporcao ? { aspectRatio: proporcao } : undefined}
    >
      <div className="absolute inset-0 grid place-items-center transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:group-hover:scale-[1.04]">
        {valida ? (
          <Image
            src={imagem.url}
            alt={imagem.alt || alt}
            fill
            sizes={sizes}
            quality={90}
            // O otimizador do Next.js não converte SVG
            unoptimized={imagem.tipo === "image/svg+xml"}
            className={`h-full w-full object-center ${inteira ? "object-contain" : "object-cover"}`}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
