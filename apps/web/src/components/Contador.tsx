"use client";

import { useEffect, useRef, useState } from "react";

// Número que sobe de 0 até ao valor quando aparece no ecrã.
// Começa já com o valor final (sem JavaScript, ou com animações desativadas, fica assim).
export default function Contador({ valor }: { valor: string }) {
  const alvo = Number.parseInt(valor, 10);
  const [atual, setAtual] = useState(valor);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || Number.isNaN(alvo) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Se já estiver à vista ao carregar a página, não anima (evita o número "piscar")
    if (el.getBoundingClientRect().top < innerHeight) return;

    setAtual("0");
    let frame = 0;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        const inicio = performance.now();
        const duracao = 1400;
        const passo = (agora: number) => {
          const t = Math.min((agora - inicio) / duracao, 1);
          // Abranda no fim, como uma mola a assentar
          const suave = 1 - Math.pow(1 - t, 4);
          setAtual(String(Math.round(alvo * suave)));
          if (t < 1) frame = requestAnimationFrame(passo);
        };
        frame = requestAnimationFrame(passo);
      },
      { threshold: 0.6 },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [alvo]);

  return (
    <span ref={ref}>
      <span className="sr-only">{valor}</span>
      <span aria-hidden>{atual}</span>
    </span>
  );
}
