import Link from "next/link";
import type { ReactNode } from "react";

// Topo das páginas /produtos e /projetos, ao estilo das páginas de gama da Apple:
// ligação de volta, título grande à esquerda e texto de apoio por baixo
export default function CabecalhoPagina({ titulo, texto }: { titulo: ReactNode; texto?: string }) {
  return (
    <div>
      <Link href="/" className="link-acao text-[0.9375rem]!">
        <span aria-hidden>‹</span> Início
      </Link>
      <h1 className="intro h-display mt-6 max-w-[18ch]">{titulo}</h1>
      {texto && <p className="intro intro-2 text-intro mt-6 max-w-[40ch]">{texto}</p>}
    </div>
  );
}
