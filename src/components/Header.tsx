const links = [
  { href: "#servicos", label: "Serviços" },
  { href: "#sobre", label: "Sobre" },
  { href: "#contato", label: "Contato" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <a href="#" className="text-lg font-extrabold tracking-tight">
          Naus<span className="text-accent">Digital</span>
        </a>
        <nav className="flex items-center gap-6 text-sm font-medium">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hidden text-muted transition-colors hover:text-foreground sm:block"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contato"
            className="rounded-full bg-brand px-4 py-2 text-white transition-opacity hover:opacity-90 dark:text-background"
          >
            Fale conosco
          </a>
        </nav>
      </div>
    </header>
  );
}
