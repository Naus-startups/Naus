"use client";

import { useEffect, useRef, useState } from "react";
import { EMAIL } from "@/components/Contato";
import { WHATSAPP, WHATSAPP_ICONE } from "@/components/RedesSociais";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

type Mensagem = { papel: "user" | "assistant"; conteudo: string };

const SAUDACAO: Mensagem = {
  papel: "assistant",
  conteudo: "Olá! Sou o assistente da Naus Digital. Em que posso ajudar?",
};

const SUGESTOES = ["Que serviços fazem?", "Quanto custa um site?", "O que é o Agenda+?"];

const CHAVE = "naus-chat";

// Igual a MAX_PERGUNTAS na API.
const MAX_PERGUNTAS = 4;

// A conversa fica guardada só neste separador, para continuar ao mudar de página.
function lerGuardado(): {
  conversaId?: string;
  mensagens: Mensagem[];
  terminada?: boolean;
} | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

export default function ChatBot() {
  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState<Mensagem[]>([SAUDACAO]);
  const [conversaId, setConversaId] = useState<string>();
  const [texto, setTexto] = useState("");
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState<string>();
  const [terminada, setTerminada] = useState(false);
  const fimRef = useRef<HTMLDivElement>(null);
  const campoRef = useRef<HTMLTextAreaElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);

  const restaurado = useRef(false);

  function alternar() {
    if (!restaurado.current) {
      restaurado.current = true;
      const guardado = lerGuardado();
      if (guardado?.mensagens?.length) {
        setMensagens(guardado.mensagens);
        setConversaId(guardado.conversaId);
        setTerminada(Boolean(guardado.terminada));
      }
    }
    setAberto((a) => !a);
  }

  useEffect(() => {
    if (!restaurado.current) return;
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify({ conversaId, mensagens, terminada }));
    } catch {}
  }, [conversaId, mensagens, terminada]);

  useEffect(() => {
    if (aberto) fimRef.current?.scrollIntoView({ block: "end" });
  }, [mensagens, aEnviar, aberto, terminada]);

  useEffect(() => {
    if (!aberto) return;
    campoRef.current?.focus();
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  async function enviar(pergunta: string) {
    const mensagem = pergunta.trim();
    if (!mensagem || aEnviar || terminada) return;

    setMensagens((m) => [...m, { papel: "user", conteudo: mensagem }]);
    setTexto("");
    setErro(undefined);
    setAEnviar(true);

    try {
      const r = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversaId,
          mensagem,
          pagina: location.pathname,
        }),
      });
      const dados = await r.json().catch(() => ({}));
      if (!r.ok) {
        throw new Error(
          r.status === 429
            ? "Muitas mensagens seguidas. Aguarde um minuto e tente novamente."
            : typeof dados.message === "string"
              ? dados.message
              : "Não foi possível responder agora.",
        );
      }
      setConversaId(dados.conversaId);
      setMensagens((m) => [...m, { papel: "assistant", conteudo: dados.resposta }]);
      setTerminada(Boolean(dados.terminada));
    } catch (e) {
      setErro(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Sem ligação ao assistente. Fale connosco pelo WhatsApp.");
    } finally {
      setAEnviar(false);
    }
  }

  function novaConversa() {
    setMensagens([SAUDACAO]);
    setConversaId(undefined);
    setTerminada(false);
    setErro(undefined);
    setTexto("");
    requestAnimationFrame(() => campoRef.current?.focus());
  }

  const soSaudacao = mensagens.length === 1;
  const restantes = MAX_PERGUNTAS - mensagens.filter((m) => m.papel === "user").length;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      {aberto && (
        <section
          id="chat-naus"
          role="dialog"
          aria-label="Assistente da Naus Digital"
          className="flex h-[min(36rem,calc(100dvh-6.5rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-paper shadow-[0_1px_2px_rgba(7,7,9,0.06),0_30px_60px_-20px_rgba(7,7,9,0.35)] ring-1 ring-line"
        >
          <header className="flex items-center justify-between gap-3 bg-ink px-5 py-4 text-white">
            <div>
              <p className="font-medium">Assistente Naus</p>
              <p className="text-sm text-white/60">Até {MAX_PERGUNTAS} perguntas por conversa</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAberto(false);
                botaoRef.current?.focus();
              }}
              aria-label="Fechar o chat"
              className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5" aria-live="polite" aria-busy={aEnviar}>
            {mensagens.map((m, i) => (
              <p
                key={i}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[0.9375rem] leading-relaxed ${
                  m.papel === "user" ? "ml-auto rounded-br-md bg-brand text-white" : "rounded-bl-md bg-ink/[0.05] text-ink"
                }`}
              >
                <span className="sr-only">{m.papel === "user" ? "Você: " : "Assistente: "}</span>
                {m.conteudo}
              </p>
            ))}

            {aEnviar && (
              <p className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-ink/[0.05] px-4 py-3.5" aria-label="O assistente está a escrever">
                {[0, 150, 300].map((atraso) => (
                  <span key={atraso} className="h-1.5 w-1.5 rounded-full bg-muted motion-safe:animate-bounce" style={{ animationDelay: `${atraso}ms` }} />
                ))}
              </p>
            )}

            {soSaudacao && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGESTOES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => enviar(s)}
                    className="rounded-full px-3.5 py-1.5 text-sm text-brand-ink ring-1 ring-brand/30 transition-colors hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {terminada && (
              <div className="rounded-2xl bg-brand/[0.06] p-4 ring-1 ring-brand/20">
                <p className="font-medium text-ink">Entre em contacto</p>
                <p className="mt-1 text-sm text-muted">Para continuar, fale com a nossa equipa ou inicie uma conversa nova.</p>
                <div className="mt-3 flex flex-col gap-2">
                  <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128c4a]"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
                      <path d={WHATSAPP_ICONE} />
                    </svg>
                    Falar no WhatsApp
                  </a>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="rounded-full px-4 py-2.5 text-center text-sm font-medium text-brand-ink ring-1 ring-brand/30 transition-colors hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    {EMAIL}
                  </a>
                </div>
              </div>
            )}

            {erro && (
              <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {erro}
              </p>
            )}
            <div ref={fimRef} />
          </div>

          <div className="border-t border-line p-3">
            {terminada ? (
              <button
                type="button"
                onClick={novaConversa}
                className="flex h-11 w-full items-center justify-center rounded-full bg-brand text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Iniciar nova conversa
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enviar(texto);
                }}
                className="flex items-end gap-2"
              >
                <label htmlFor="chat-mensagem" className="sr-only">
                  Escreva a sua pergunta
                </label>
                <textarea
                  id="chat-mensagem"
                  ref={campoRef}
                  rows={1}
                  maxLength={1000}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      enviar(texto);
                    }
                  }}
                  placeholder="Escreva a sua pergunta…"
                  className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl bg-ink/[0.04] px-4 py-2.5 text-[0.9375rem] outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand"
                />
                <button
                  type="submit"
                  disabled={aEnviar || !texto.trim()}
                  aria-label="Enviar"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white transition-opacity disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </form>
            )}
            {!terminada && restantes <= 2 && restantes > 0 && (
              <p className="mt-2 text-center text-xs text-muted">
                {restantes === 1 ? "Resta 1 pergunta nesta conversa." : `Restam ${restantes} perguntas nesta conversa.`}
              </p>
            )}
            {!terminada && (
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-2 rounded-2xl py-2 text-sm font-medium text-[#128c4a] transition-colors hover:bg-[#25d366]/10"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
                  <path d={WHATSAPP_ICONE} />
                </svg>
                Falar com uma pessoa no WhatsApp
              </a>
            )}
          </div>
        </section>
      )}

      <button
        ref={botaoRef}
        type="button"
        onClick={alternar}
        aria-expanded={aberto}
        aria-controls="chat-naus"
        aria-label={aberto ? "Fechar o chat" : "Abrir o chat com o assistente"}
        className="grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-[0_12px_30px_-8px_rgba(1,65,251,0.6)] transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        {aberto ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 9l6 6 6-6" />
          </svg>
        ) : (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-5 4V5.5Z" />
            <path d="M8.5 9.5h.01M12 9.5h.01M15.5 9.5h.01" />
          </svg>
        )}
      </button>
    </div>
  );
}
