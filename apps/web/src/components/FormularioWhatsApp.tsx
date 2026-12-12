"use client";

import { useEffect, useState, type FormEvent } from "react";
import { EMAIL, WHATSAPP, WHATSAPP_ICONE } from "@/components/RedesSociais";

const campo =
  "w-full rounded-2xl bg-white/10 px-5 py-4 text-base text-white ring-1 ring-white/20 ring-inset transition-colors placeholder:text-white/55 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white";

const PREFIXO = "Tenho interesse em: ";

// Troca a linha do assunto anterior pela nova e mantém o que a pessoa escreveu por baixo
function comAssunto(pedido: string, assunto: string) {
  const resto = pedido.startsWith(PREFIXO) ? pedido.slice(pedido.indexOf("\n") + 1 || pedido.length) : pedido;
  return `${PREFIXO}${assunto}.\n${resto}`;
}

// Formulário da secção Contactos: junta nome, email e pedido numa mensagem e abre o WhatsApp
// da Naus com ela já escrita. Ao clicar num cartão com data-assunto (produtos, serviços,
// soluções, projetos), o pedido fica preenchido com esse assunto.
export default function FormularioWhatsApp() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [pedido, setPedido] = useState("");

  useEffect(() => {
    function aoClicar(e: MouseEvent) {
      const alvo = (e.target as Element | null)?.closest<HTMLElement>("[data-assunto]");
      const assunto = alvo?.dataset.assunto;
      if (!assunto) return;
      // Cada clique substitui o assunto anterior
      setPedido((atual) => comAssunto(atual, assunto));
    }
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const mensagem = [
      "Olá, Naus Digital!",
      "",
      `*Nome:* ${nome.trim()}`,
      `*Email:* ${email.trim()}`,
      "",
      "*O que preciso:*",
      pedido.trim(),
    ].join("\n");
    window.open(`${WHATSAPP}?text=${encodeURIComponent(mensagem)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={enviar} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className="text-sm text-muted">Nome</span>
          <input
            name="nome"
            required
            autoComplete="name"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="O seu nome"
            className={campo}
          />
        </label>
        <label className="grid gap-2">
          <span className="text-sm text-muted">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@empresa.com"
            className={campo}
          />
        </label>
      </div>
      <label className="grid gap-2">
        <span className="text-sm text-muted">O que precisa</span>
        <textarea
          id="pedido"
          name="pedido"
          required
          rows={4}
          value={pedido}
          onChange={(e) => setPedido(e.target.value)}
          placeholder="Ex.: um site para a minha loja, com catálogo e pedidos online."
          className={`${campo} resize-none`}
        />
      </label>

      <button
        type="submit"
        className="btn group mt-2 justify-center bg-white py-4! text-brand hover:bg-[#25d366] hover:text-white"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
          <path d={WHATSAPP_ICONE} />
        </svg>
        Enviar pelo WhatsApp
      </button>
      <p className="text-center text-sm text-muted">
        Prefere email?{" "}
        <a href={`mailto:${EMAIL}`} className="underline underline-offset-4 hover:text-white">
          {EMAIL}
        </a>
      </p>
    </form>
  );
}
