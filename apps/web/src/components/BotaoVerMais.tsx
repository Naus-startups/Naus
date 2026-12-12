import Link from "next/link";

// Botão por baixo dos destaques de Produtos e Projetos: leva à lista completa
export default function BotaoVerMais({ href }: { href: string }) {
  return (
    <div className="mt-14 flex justify-end">
      <Link href={href} className="btn btn-brand px-4.5! py-2.5! text-sm!">
        Ver mais <span aria-hidden>›</span>
      </Link>
    </div>
  );
}
