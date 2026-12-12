"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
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
const MAX_PERGUNTAS = 10;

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

// Negrito e itálico dentro de uma linha (**texto**, *texto*).
function emLinha(linha: string): ReactNode[] {
  return linha.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((parte, i) => {
    if (parte.length > 4 && parte.startsWith("**") && parte.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold">
          {parte.slice(2, -2)}
        </strong>
      );
    }
    if (parte.length > 2 && parte.startsWith("*") && parte.endsWith("*")) return <em key={i}>{parte.slice(1, -1)}</em>;
    return parte;
  });
}

// Mostra o markdown simples das respostas (negrito, itálico, listas) sem os asteriscos.
function Formatado({ texto }: { texto: string }) {
  const blocos: ReactNode[] = [];
  type Lista = { ordenada: boolean; itens: string[] };
  let lista = null as Lista | null;

  const fecharLista = () => {
    if (!lista) return;
    const Tag = lista.ordenada ? "ol" : "ul";
    blocos.push(
      <Tag key={blocos.length} className={`space-y-1 pl-5 ${lista.ordenada ? "list-decimal" : "list-disc"} marker:text-muted`}>
        {lista.itens.map((item, i) => (
          <li key={i}>{emLinha(item)}</li>
        ))}
      </Tag>,
    );
    lista = null;
  };

  for (const bruta of texto.split("\n")) {
    const linha = bruta.replace(/^#{1,6}\s+/, "");
    const item = linha.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/);
    if (item) {
      const ordenada = Boolean(item[1]);
      if (lista?.ordenada !== ordenada) fecharLista();
      lista ??= { ordenada, itens: [] };
      lista.itens.push(item[2]);
      continue;
    }
    fecharLista();
    if (linha.trim()) blocos.push(<p key={blocos.length}>{emLinha(linha)}</p>);
  }
  fecharLista();

  return <div className="space-y-2">{blocos}</div>;
}

// Escreve a resposta nova aos poucos, como se o assistente estivesse a digitar.
function Revelar({ texto, aoAvancar, aoTerminar }: { texto: string; aoAvancar: () => void; aoTerminar: () => void }) {
  // Com "reduzir movimento" ativo, a resposta aparece logo inteira.
  const [semAnimacao] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visiveis, setVisiveis] = useState(semAnimacao ? texto.length : 0);

  useEffect(() => {
    if (semAnimacao) return;
    // Cerca de 2 segundos, seja qual for o tamanho da resposta.
    const passo = Math.max(2, Math.ceil(texto.length / 120));
    const id = setInterval(() => setVisiveis((v) => Math.min(texto.length, v + passo)), 16);
    return () => clearInterval(id);
  }, [texto, semAnimacao]);

  useEffect(() => {
    aoAvancar();
    if (visiveis >= texto.length) aoTerminar();
  }, [visiveis, texto, aoAvancar, aoTerminar]);

  let parcial = texto.slice(0, visiveis);
  // Fecha um negrito a meio para não aparecerem asteriscos soltos.
  if ((parcial.match(/\*\*/g)?.length ?? 0) % 2) parcial += "**";

  return (
    <>
      <span className="sr-only">{texto}</span>
      <span aria-hidden>
        <Formatado texto={parcial} />
      </span>
    </>
  );
}

function BotaoWhatsApp({ grande = false }: { grande?: boolean }) {
  return (
    <a
      href={WHATSAPP}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center justify-center gap-2 rounded-full bg-[#25d366] font-medium text-white transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128c4a] ${
        grande ? "h-12 w-full text-[0.9375rem]" : "w-fit px-4 py-2 text-sm"
      }`}
    >
      <svg viewBox="0 0 24 24" width={grande ? 20 : 16} height={grande ? 20 : 16} fill="currentColor" aria-hidden>
        <path d={WHATSAPP_ICONE} />
      </svg>
      Falar no WhatsApp
    </a>
  );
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
  // Índice da resposta que está a ser escrita aos poucos.
  const [aRevelar, setARevelar] = useState<number | null>(null);
  const descer = useCallback(() => fimRef.current?.scrollIntoView({ block: "end" }), []);
  const revelada = useCallback(() => setARevelar(null), []);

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

    const indiceResposta = mensagens.length + 1;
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
      setARevelar(indiceResposta);
      setTerminada(Boolean(dados.terminada));
    } catch (e) {
      setErro(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Sem ligação ao assistente. Fale connosco pelo WhatsApp.");
    } finally {
      setAEnviar(false);
    }
  }

  const soSaudacao = mensagens.length === 1;
  const restantes = MAX_PERGUNTAS - mensagens.filter((m) => m.papel === "user").length;
  // Depois de a última resposta acabar de aparecer, fica só o WhatsApp.
  const fechado = terminada && aRevelar === null;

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
            {mensagens.map((m, i) =>
              m.papel === "user" ? (
                <p
                  key={i}
                  className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[0.9375rem] leading-relaxed text-white motion-safe:animate-[rise_0.3s_ease-out]"
                >
                  <span className="sr-only">Você: </span>
                  {m.conteudo}
                </p>
              ) : (
                <div key={i} className="space-y-2 motion-safe:animate-[rise_0.3s_ease-out]">
                  <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-ink/[0.05] px-4 py-2.5 text-[0.9375rem] leading-relaxed text-ink">
                    <span className="sr-only">Assistente: </span>
                    {i === aRevelar ? (
                      <Revelar texto={m.conteudo} aoAvancar={descer} aoTerminar={revelada} />
                    ) : (
                      <Formatado texto={m.conteudo} />
                    )}
                  </div>
                  {/* Quando a resposta fala do WhatsApp, aparece o botão para abrir a conversa. */}
                  {i > 0 && i !== aRevelar && !fechado && /whatsapp/i.test(m.conteudo) && <BotaoWhatsApp />}
                </div>
              ),
            )}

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

            {erro && (
              <div role="alert" className="space-y-2">
                <p className="w-fit max-w-[85%] rounded-2xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{erro}</p>
                <BotaoWhatsApp />
              </div>
            )}
            <div ref={fimRef} />
          </div>

          {fechado ? (
            <div className="space-y-3 border-t border-line p-4 motion-safe:animate-[rise_0.4s_ease-out]">
              <p className="text-center text-sm text-muted">
                Chegou ao limite de perguntas desta conversa. Continue connosco pelo WhatsApp.
              </p>
              <BotaoWhatsApp grande />
            </div>
          ) : (
            <div className="border-t border-line p-3">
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
                  disabled={aEnviar || terminada || !texto.trim()}
                  aria-label="Enviar"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white transition-[opacity,transform] active:scale-95 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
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
              {restantes <= 2 && restantes > 0 && (
                <p className="mt-2 text-center text-xs text-muted">
                  {restantes === 1 ? "Resta 1 pergunta nesta conversa." : `Restam ${restantes} perguntas nesta conversa.`}
                </p>
              )}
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
            </div>
          )}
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
