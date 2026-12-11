import Image from "next/image";
import { documentToReactComponents, type Options } from "@contentful/rich-text-react-renderer";
import { BLOCKS, INLINES, MARKS, type Document } from "@contentful/rich-text-types";
import type { BlocoNaus, ImagemCms } from "@/lib/contentful/types";

// Mostra o Rich Text do Contentful com o estilo do site.
// Os "target" embutidos já vêm trocados por data.imagem / data.bloco (ver mapearRichText).

const opcoes: Options = {
  renderMark: {
    [MARKS.BOLD]: (texto) => <strong className="font-medium text-ink">{texto}</strong>,
  },
  renderNode: {
    [BLOCKS.PARAGRAPH]: (_no, filhos) => <p>{filhos}</p>,
    [BLOCKS.UL_LIST]: (_no, filhos) => <ul className="list-disc space-y-1 pl-5">{filhos}</ul>,
    [BLOCKS.OL_LIST]: (_no, filhos) => <ol className="list-decimal space-y-1 pl-5">{filhos}</ol>,
    [INLINES.HYPERLINK]: (no, filhos) => {
      const uri = String(no.data.uri ?? "");
      const externo = /^https?:\/\//.test(uri);
      return (
        <a href={uri} className="link-line" {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {filhos}
        </a>
      );
    },
    [BLOCKS.EMBEDDED_ASSET]: (no) => {
      const imagem = no.data.imagem as ImagemCms | null | undefined;
      if (!imagem?.tipo.startsWith("image/") || !imagem.largura || !imagem.altura) return null;
      return (
        <Image
          src={imagem.url}
          alt={imagem.alt}
          width={imagem.largura}
          height={imagem.altura}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="h-auto w-full rounded-3xl"
        />
      );
    },
    [BLOCKS.EMBEDDED_ENTRY]: (no) => {
      const bloco = no.data.bloco as BlocoNaus | null | undefined;
      if (!bloco) return null;
      return (
        <div className="cartao p-6">
          {bloco.titulo && <p className="font-medium text-ink">{bloco.titulo}</p>}
          {bloco.texto && <TextoRico documento={bloco.texto} className="mt-2" />}
        </div>
      );
    },
    [INLINES.EMBEDDED_ENTRY]: (no) => {
      const bloco = no.data.bloco as BlocoNaus | null | undefined;
      return bloco?.titulo ? <span>{bloco.titulo}</span> : null;
    },
    // Ligações para entradas/assets: mostra só o texto (o site ainda não tem páginas por entrada)
    [INLINES.ENTRY_HYPERLINK]: (_no, filhos) => <>{filhos}</>,
    [INLINES.ASSET_HYPERLINK]: (no, filhos) => {
      const imagem = no.data.imagem as ImagemCms | null | undefined;
      return imagem ? (
        <a href={imagem.url} className="link-line" target="_blank" rel="noopener noreferrer">
          {filhos}
        </a>
      ) : (
        <>{filhos}</>
      );
    },
  },
};

export default function TextoRico({ documento, className = "" }: { documento: Document; className?: string }) {
  return <div className={`space-y-4 ${className}`}>{documentToReactComponents(documento, opcoes)}</div>;
}
