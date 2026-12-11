"use client";

import { Children, useState, type ReactNode } from "react";

// Grelha que mostra só os primeiros itens; "Ver mais" mostra os restantes na mesma grelha
export default function GrelhaVerMais({ limite, className, children }: { limite: number; className: string; children: ReactNode }) {
  const itens = Children.toArray(children);
  const [expandido, setExpandido] = useState(false);
  const temMais = itens.length > limite;

  return (
    <>
      <div className={className}>{expandido ? itens : itens.slice(0, limite)}</div>
      {temMais && (
        <div className="mt-14 flex justify-end">
          <button
            type="button"
            onClick={() => setExpandido(!expandido)}
            aria-expanded={expandido}
            className="btn btn-brand px-4.5! py-2.5! text-sm!"
          >
            {expandido ? "Ver menos" : `Ver mais (${itens.length - limite})`}
          </button>
        </div>
      )}
    </>
  );
}
