"use client";

import { Children, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

// Velocidade do deslize contínuo, em píxeis por segundo
const VELOCIDADE = 40;
// Depois de um toque ou de uma seta, espera este tempo antes de retomar o deslize
const PAUSA_APOS_INTERACAO = 1500;

const consultaMovimento = "(prefers-reduced-motion: reduce)";
function subscreverMovimento(avisar: () => void) {
  const media = window.matchMedia(consultaMovimento);
  media.addEventListener("change", avisar);
  return () => media.removeEventListener("change", avisar);
}

// Carrossel de Produtos e Projetos (4 ou mais itens): desliza sozinho e sem parar (4 cartões à vista
// em computador), com setas ao meio dos lados e deslize com o dedo ou o rato; "Ver mais" mostra todos em grelha.
// Os cartões aparecem duas vezes seguidas: ao chegar à cópia, a posição recua uma volta sem se notar.
type Props = {
  /** Nome da lista para leitores de ecrã, ex.: "Produtos" */
  rotulo: string;
  /** Nome de um item, para as setas, ex.: "produto" */
  item: string;
  children: ReactNode;
};

export default function Carrossel({ rotulo, item: nomeItem, children }: Props) {
  const itens = Children.toArray(children);
  const pista = useRef<HTMLDivElement>(null);
  const topo = useRef<HTMLDivElement>(null);
  const [expandido, setExpandido] = useState(false);
  const [noEcra, setNoEcra] = useState(false);
  // Rato por cima ou foco do teclado: pausa enquanto durar
  const emInteracao = useRef(false);
  // Toques e setas: pausa até este instante (performance.now)
  const pausaAte = useRef(0);
  const movimentoReduzido = useSyncExternalStore(
    subscreverMovimento,
    () => window.matchMedia(consultaMovimento).matches,
    () => false,
  );

  // Só anda quando está visível no ecrã
  useEffect(() => {
    const el = topo.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => setNoEcra(entrada.isIntersecting), { threshold: 0.4 });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  // Largura de uma volta completa (todos os cartões originais) e de um passo (um cartão + espaço)
  const medir = useCallback(() => {
    const el = pista.current;
    if (!el) return null;
    const primeiro = el.children[0] as HTMLElement | undefined;
    const copia = el.children[itens.length] as HTMLElement | undefined;
    if (!primeiro || !copia) return null;
    const espaco = parseFloat(getComputedStyle(el).columnGap) || 0;
    return { el, volta: copia.offsetLeft - primeiro.offsetLeft, passo: primeiro.offsetWidth + espaco };
  }, [itens.length]);

  const automatico = !expandido && noEcra && !movimentoReduzido;

  // Deslize contínuo: a posição é guardada com casas decimais para o movimento lento ficar suave
  useEffect(() => {
    if (!automatico) return;
    let quadro = 0;
    let anterior = performance.now();
    let posicao = pista.current?.scrollLeft ?? 0;

    const passo = (agora: number) => {
      const dt = Math.min(agora - anterior, 100) / 1000;
      anterior = agora;
      const m = medir();
      if (m && m.volta > 0) {
        if (emInteracao.current || agora < pausaAte.current) {
          // Parado: acompanha a posição que o utilizador escolheu
          posicao = m.el.scrollLeft;
        } else {
          posicao += VELOCIDADE * dt;
          if (posicao >= m.volta) posicao -= m.volta;
          m.el.scrollLeft = posicao;
        }
      }
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [automatico, medir]);

  // Setas: um cartão para cada lado, com animação; nunca chega a um fim
  function clicarSeta(direcao: 1 | -1) {
    const m = medir();
    if (!m) return;
    pausaAte.current = performance.now() + PAUSA_APOS_INTERACAO;
    // Antes de recuar no início (ou avançar para lá da cópia), salta uma volta sem animação
    if (direcao === -1 && m.el.scrollLeft < m.passo) m.el.scrollLeft += m.volta;
    if (direcao === 1 && m.el.scrollLeft + m.passo > m.el.scrollWidth - m.el.clientWidth) m.el.scrollLeft -= m.volta;
    m.el.scrollTo({ left: m.el.scrollLeft + direcao * m.passo, behavior: movimentoReduzido ? "auto" : "smooth" });
  }

  function alternar() {
    // Ao recolher, volta ao início da lista para não deixar o utilizador a meio da página
    if (expandido) topo.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setExpandido(!expandido);
  }

  // Setas sobre os lados do carrossel, a meio da altura dos cartões
  const seta =
    "absolute top-1/2 z-10 -mt-6 grid h-12 w-12 place-items-center rounded-full border border-line bg-paper/85 text-lg shadow-lg backdrop-blur transition-colors duration-200 hover:bg-brand hover:text-white";

  return (
    <div
      ref={topo}
      className="reveal scroll-mt-28"
      onMouseEnter={() => (emInteracao.current = true)}
      onMouseLeave={() => (emInteracao.current = false)}
      // Só o foco do teclado pausa: um toque numa seta não deve deixar o carrossel parado
      onFocusCapture={(e) => (emInteracao.current = e.target.matches(":focus-visible"))}
      onBlurCapture={() => (emInteracao.current = false)}
      onTouchStart={() => (emInteracao.current = true)}
      onTouchEnd={() => {
        emInteracao.current = false;
        // Deixa terminar o deslize do dedo antes de retomar
        pausaAte.current = performance.now() + PAUSA_APOS_INTERACAO;
      }}
    >
      {expandido ? (
        // As chaves obrigam a recriar a pista: ao recolher, o carrossel recomeça no 1.º produto
        <div key="grelha" className="grid gap-5 md:grid-cols-3 lg:grid-cols-4">
          {itens.map((item, i) => (
            <div key={i} className="flex">
              {item}
            </div>
          ))}
        </div>
      ) : (
        <div key="pista" className="relative">
          <div
            ref={pista}
            role="region"
            aria-roledescription="carrossel"
            aria-label={rotulo}
            tabIndex={0}
            // py-2/-my-2: espaço para o cartão subir ao passar o rato sem ser cortado
            className="-my-2 flex gap-5 overflow-x-auto py-2 outline-none scrollbar-none focus-visible:ring-2 focus-visible:ring-brand [&::-webkit-scrollbar]:hidden"
          >
            {[...itens, ...itens].map((item, i) => {
              const copia = i >= itens.length;
              return (
                <div
                  key={i}
                  // A cópia é só visual: fica fora do teclado e dos leitores de ecrã
                  aria-hidden={copia || undefined}
                  inert={copia}
                  className="flex w-[85%] shrink-0 sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]"
                >
                  {item}
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => clicarSeta(-1)} aria-label={`${nomeItem[0].toUpperCase()}${nomeItem.slice(1)} anterior`} className={`${seta} left-0 -translate-x-1/3`}>
            <span aria-hidden>←</span>
          </button>
          <button type="button" onClick={() => clicarSeta(1)} aria-label={`${nomeItem[0].toUpperCase()}${nomeItem.slice(1)} seguinte`} className={`${seta} right-0 translate-x-1/3`}>
            <span aria-hidden>→</span>
          </button>
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <button type="button" onClick={alternar} aria-expanded={expandido} className="btn btn-brand px-4.5! py-2.5! text-sm!">
          {expandido ? "Ver menos" : `Ver mais (${itens.length})`}
        </button>
      </div>
    </div>
  );
}
