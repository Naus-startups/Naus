import type { ReactNode } from "react";

// Cabeçalho de secção em duas colunas, ao estilo Apple:
// título à esquerda, texto curto à direita, alinhados pela base.
export default function CabecalhoSecao({
  titulo,
  destaque,
  texto,
}: {
  titulo: string;
  destaque?: string;
  texto: ReactNode;
}) {
  return (
    <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-10">
      <h2 className="h-section reveal md:col-span-8 lg:col-span-7">
        {titulo}
        {destaque && (
          <>
            {" "}
            <span className="text-muted">{destaque}</span>
          </>
        )}
      </h2>
      <p className="reveal max-w-md text-lg leading-relaxed text-muted md:col-span-4 md:col-start-9 lg:col-span-4 lg:col-start-9">
        {texto}
      </p>
    </div>
  );
}
