"use client";

import { useEffect, useRef, useState } from "react";

type Link = { href: string; label: string };

export default function MobileMenu({ links }: { links: Link[] }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Fecha com Escape ou ao clicar fora do menu
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    const aoClicar = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("pointerdown", aoClicar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("pointerdown", aoClicar);
    };
  }, [aberto]);

  return (
    <div ref={ref} className="relative lg:hidden">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls="menu-movel"
        aria-label={aberto ? "Fechar o menu" : "Abrir o menu"}
        onClick={() => setAberto((v) => !v)}
        // Área de toque de 44px, sem mudar o aspeto do texto
        className="-mr-3 min-h-11 min-w-11 px-3 text-sm"
      >
        {aberto ? "Fechar" : "Menu"}
      </button>
      {aberto && (
        <nav
          id="menu-movel"
          aria-label="Principal"
          className="absolute right-0 mt-5 flex w-60 flex-col rounded-2xl bg-paper p-2 shadow-[0_20px_50px_-15px_rgba(7,7,9,0.3)]"
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setAberto(false)}
              className="rounded-xl px-4 py-3 text-[0.9375rem] transition-colors hover:bg-ink/[0.04] hover:text-brand-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </div>
  );
}
