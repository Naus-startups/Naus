import Link from "next/link";
import Logo from "@/components/Logo";
import MobileMenu from "@/components/MobileMenu";

export const links = [
  { href: "/#inicio", label: "Início" },
  { href: "/#sobre", label: "Sobre nós" },
  { href: "/#servicos", label: "Serviços" },
  { href: "/#produtos", label: "Produtos" },
  { href: "/#projetos", label: "Projetos" },
  { href: "/#contactos", label: "Contactos" },
];

export default function Header() {
  return (
    <header className="chrome sticky top-0 z-30">
      <div className="container-x flex h-18 items-center justify-between gap-8">
        <Link href="/#inicio" aria-label="Naus Digital — início" className="group text-[1.625rem] transition-opacity hover:opacity-80">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-7 text-sm lg:flex">
          {links.slice(1).map((link) => (
            <Link key={link.href} href={link.href} className="link-line">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/#contactos" className="btn btn-ink hidden py-2.5! lg:inline-flex">
          Iniciar projeto
        </Link>
        <MobileMenu links={links} />
      </div>
    </header>
  );
}
