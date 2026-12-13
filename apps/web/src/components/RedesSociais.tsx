export const EMAIL = "naus.digital.ao@gmail.com";

// Número da Naus em formato internacional, só dígitos (244 = Angola)
export const WHATSAPP = "https://wa.me/244942698166";

// Telefone e localização da Naus: preencher com os dados reais para aparecerem no rodapé e nos Contactos.
// Telefone em formato internacional, com espaços (ex.: "+244 900 000 000"). Enquanto vazios, não aparecem.
export const TELEFONE: string = "";
export const LOCALIZACAO: string = "";

export const WHATSAPP_ICONE = "M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8Zm8.4-18.2A11.8 11.8 0 0 0 1.8 17.9L.2 23.8l6-1.6A11.8 11.8 0 0 0 23.8 12c0-3.2-1.2-6.1-3.4-8.4Z";

// Substituir pelos endereços reais das páginas da Naus Digital.
const redes = [
  {
    nome: "WhatsApp",
    href: WHATSAPP,
    icone: <path d={WHATSAPP_ICONE} />,
  },
  {
    nome: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597076040339",
    icone: (
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5H16.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.4V21h3.1Z" />
    ),
  },
  {
    nome: "Instagram",
    href: "https://www.instagram.com/naus_digital",
    icone: (
      <path d="M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm5.9-7.8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8.3c-.1-1.5-.4-2.8-1.5-3.8-1-1-2.4-1.4-3.8-1.5H8.3c-1.5.1-2.8.4-3.8 1.5-1 1-1.4 2.4-1.5 3.8v7.4c.1 1.5.4 2.8 1.5 3.8 1 1 2.4 1.4 3.8 1.5h7.4c1.5-.1 2.8-.4 3.8-1.5 1-1 1.4-2.4 1.5-3.8V8.3Zm-1.9 9.5a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.4.4s-4.2.1-5.4-.4a3 3 0 0 1-1.7-1.7c-.5-1.2-.4-4-.4-5.4s-.1-4.2.4-5.4a3 3 0 0 1 1.7-1.7c1.2-.5 4-.4 5.4-.4s4.2-.1 5.4.4a3 3 0 0 1 1.7 1.7c.5 1.2.4 4 .4 5.4s.1 4.2-.4 5.4Z" />
    ),
  },
  {
    nome: "TikTok",
    href: "https://www.tiktok.com/@naus.digital",
    icone: (
      <path d="M16.6 3h-3v12.2a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.6a5.7 5.7 0 1 0 4.8 5.6V9.1a7.4 7.4 0 0 0 4.4 1.4v-3a4.4 4.4 0 0 1-4.4-4.5Z" />
    ),
  },
  {
    nome: "LinkedIn",
    href: "https://www.linkedin.com/in/naus-startup-801227453/",
    icone: (
      <path d="M6.9 8.6H3.6V21h3.3V8.6ZM5.3 3a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM21 13.9c0-3.3-.7-5.6-4.5-5.6-1.8 0-3 1-3.5 1.9V8.6H9.8V21h3.3v-6.1c0-1.6.3-3.2 2.3-3.2s2 1.9 2 3.3v6H21v-7.1Z" />
    ),
  },
];

export default function RedesSociais({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {redes.map((rede) => (
        <li key={rede.nome}>
          <a
            href={rede.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={rede.nome}
            title={rede.nome}
            className="grid h-11 w-11 place-items-center rounded-full bg-ink/5 text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-paper"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
              {rede.icone}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
