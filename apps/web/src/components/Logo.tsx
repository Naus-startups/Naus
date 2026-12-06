// Símbolo e logótipo da Naus Digital, redesenhados em vetor a partir do ficheiro original.
// A parte preta usa currentColor para ficar branca em fundos escuros.

export const SIMBOLO_AZUL =
  "M0 2C208 133 251 218 315 328L0 328Z";
export const SIMBOLO_PRETO =
  "M58 0L372 0Q385 0 385 13L385 328L350 328C295 228 238 120 58 0Z";

export function Simbolo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 385 328" aria-hidden className={className}>
      <path d={SIMBOLO_AZUL} fill="var(--brand-mark)" />
      <path d={SIMBOLO_PRETO} fill="currentColor" />
    </svg>
  );
}

// Versão horizontal: símbolo à esquerda, NAUS com DIGITAL por baixo.
// O tamanho controla-se pelo font-size do elemento (ex.: text-[1.5rem]).
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`inline-flex items-center gap-[0.35em] ${className}`}>
      {/* Símbolo com a altura total do texto (NAUS + DIGITAL), alinhado ao centro */}
      <Simbolo className="h-[1.16em] w-auto shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-[0.06em]" />
      <span className="wordmark flex flex-col">
        <span className="text-[1em] leading-[0.74]">NAUS</span>
        <span className="mt-[0.2em] flex justify-between text-[0.22em] leading-none text-brand-mark">
          {"DIGITAL".split("").map((letra, i) => (
            <span key={i}>{letra}</span>
          ))}
        </span>
      </span>
    </span>
  );
}
