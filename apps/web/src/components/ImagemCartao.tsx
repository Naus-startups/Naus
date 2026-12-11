import Image from "next/image";
import type { ReactNode } from "react";
import type { ImagemCms } from "@/lib/contentful/types";

// Imagem dos cartões de Produtos e Projetos, vinda dos Assets do Contentful (campo "midia naus").
// O contentor fixa a proporção e corta o que sobra (cover, ao centro): qualquer imagem nova
// fica com o mesmo formato, sem deformar nem mudar o tamanho do cartão.
const FORMATOS = {
  retrato: "aspect-4/5 rounded-3xl", // Projetos
  paisagem: "aspect-16/10 rounded-2xl", // Produtos
} as const;

type Props = {
  imagem?: ImagemCms | null;
  alt: string;
  formato: keyof typeof FORMATOS;
  /** Largura ocupada em cada ecrã, para o Next.js escolher o tamanho certo do ficheiro */
  sizes: string;
  /** Cor de fundo do cartão: aparece sem imagem e por trás de imagens transparentes */
  fundo?: string;
  /** Conteúdo mostrado quando não há imagem */
  children?: ReactNode;
};

// Só ficheiros de imagem: vídeos e PDF do Contentful vêm de outros domínios e não são imagens
function imagemValida(imagem: ImagemCms | null | undefined): imagem is ImagemCms {
  return !!imagem?.url.startsWith("https://images.ctfassets.net/") && (!imagem.tipo || imagem.tipo.startsWith("image/"));
}

export default function ImagemCartao({ imagem, alt, formato, sizes, fundo = "", children }: Props) {
  const valida = imagemValida(imagem);

  return (
    <div className={`relative w-full overflow-hidden ${FORMATOS[formato]} ${fundo}`}>
      <div className="absolute inset-0 grid place-items-center transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:group-hover:scale-[1.04]">
        {valida ? (
          <Image
            src={imagem.url}
            alt={imagem.alt || alt}
            fill
            sizes={sizes}
            // O otimizador do Next.js não converte SVG
            unoptimized={imagem.tipo === "image/svg+xml"}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
