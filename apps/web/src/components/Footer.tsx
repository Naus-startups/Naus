import Link from "next/link";
import { links } from "@/components/Header";
import Logo from "@/components/Logo";
import RedesSociais, { EMAIL, LOCALIZACAO, TELEFONE, WHATSAPP } from "@/components/RedesSociais";

export default function Footer() {
  return (
    <footer className="secao on-dark">
      <div className="container-x pt-20">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link href="/#inicio" aria-label="Naus Digital — início" className="group inline-block text-[2rem]">
              <Logo />
            </Link>
            <p className="mt-6 max-w-xs text-muted">Apps, websites e sistemas para empresas.</p>
            <RedesSociais className="mt-8" />
          </div>
          <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm md:col-span-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="link-line self-start">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-3 text-sm md:col-span-3">
            <a href={`mailto:${EMAIL}`} className="link-line self-start">
              {EMAIL}
            </a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="link-line self-start">
              WhatsApp
            </a>
            {TELEFONE && (
              <a href={`tel:${TELEFONE.replace(/\s/g, "")}`} className="link-line self-start">
                {TELEFONE}
              </a>
            )}
            {LOCALIZACAO && <p className="text-muted">{LOCALIZACAO}</p>}
          </div>
        </div>
        <div className="label mt-20 flex justify-between py-8">
          <span>© 2026 Naus Digital</span>
          <span className="flex gap-6">
            <Link href="/privacidade" className="link-line">
              Privacidade
            </Link>
            <a href="#topo" className="link-line">
              Voltar ao topo ↑
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
