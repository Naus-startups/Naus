"use client";

import { useCallback, useState } from "react";
import { API_URL } from "@/components/ChatBot";

type Resumo = {
  id: string;
  criadaEm: string;
  atualizadaEm: string;
  pagina: string | null;
  totalMensagens: number;
  primeiraPergunta: string | null;
};

type Mensagem = { papel: "user" | "assistant"; conteudo: string; criadaEm: string };

const data = (iso: string) =>
  new Date(iso).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" });

export default function PainelConversas() {
  const [token, setToken] = useState("");
  const [entrada, setEntrada] = useState("");
  const [conversas, setConversas] = useState<Resumo[]>();
  const [selecionada, setSelecionada] = useState<string>();
  const [mensagens, setMensagens] = useState<Mensagem[]>();
  const [erro, setErro] = useState<string>();
  const [aCarregar, setACarregar] = useState(false);

  const pedir = useCallback(
    async (caminho: string, t = token) => {
      const r = await fetch(`${API_URL}${caminho}`, { headers: { Authorization: `Bearer ${t}` } });
      if (r.status === 401) {
        setToken("");
        throw new Error("Palavra-passe errada.");
      }
      if (!r.ok) throw new Error("Não foi possível carregar.");
      return r.json();
    },
    [token],
  );

  const carregar = useCallback(
    async (t = token) => {
      setACarregar(true);
      setErro(undefined);
      try {
        setConversas(await pedir("/admin/conversas", t));
        setToken(t);
      } catch (e) {
        setErro(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Sem ligação à API.");
      } finally {
        setACarregar(false);
      }
    },
    [pedir, token],
  );

  async function abrir(id: string) {
    setSelecionada(id);
    setMensagens(undefined);
    try {
      setMensagens((await pedir(`/admin/conversas/${id}`)).mensagens);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível abrir a conversa.");
    }
  }

  if (!token || !conversas) {
    return (
      <main className="container-x grid min-h-dvh place-items-center py-16">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            carregar(entrada);
          }}
          className="cartao w-full max-w-sm p-8"
        >
          <h1 className="text-2xl font-medium tracking-tight">Conversas do chat</h1>
          <label htmlFor="token" className="mt-6 block text-sm text-muted">
            Palavra-passe do painel
          </label>
          <input
            id="token"
            type="password"
            autoComplete="current-password"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            className="mt-2 w-full rounded-xl bg-ink/[0.04] px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
          {erro && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {erro}
            </p>
          )}
          <button type="submit" disabled={!entrada || aCarregar} className="btn btn-brand mt-6 w-full disabled:opacity-50">
            {aCarregar ? "A entrar…" : "Entrar"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="container-x py-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="h-section">Conversas do chat</h1>
        <button type="button" onClick={() => carregar()} className="btn btn-ink" disabled={aCarregar}>
          {aCarregar ? "A atualizar…" : "Atualizar"}
        </button>
      </div>
      <p className="mt-2 text-muted">{conversas.length} conversas, das mais recentes para as mais antigas.</p>
      {erro && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {erro}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <ul className="space-y-2 lg:col-span-5">
          {conversas.length === 0 && <li className="text-muted">Ainda não há conversas.</li>}
          {conversas.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => abrir(c.id)}
                aria-current={c.id === selecionada}
                className={`w-full rounded-2xl p-4 text-left ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                  c.id === selecionada ? "bg-brand/[0.06] ring-brand" : "ring-line hover:bg-ink/[0.03]"
                }`}
              >
                <span className="line-clamp-2 font-medium">{c.primeiraPergunta ?? "(sem mensagens)"}</span>
                <span className="mt-1 block text-sm text-muted">
                  {data(c.atualizadaEm)} · {c.totalMensagens} mensagens{c.pagina ? ` · ${c.pagina}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <section aria-label="Conversa selecionada" className="lg:col-span-7">
          {!selecionada && <p className="text-muted">Escolha uma conversa para a ler.</p>}
          {selecionada && !mensagens && <p className="text-muted">A carregar…</p>}
          {mensagens && (
            <ol className="space-y-3 rounded-3xl p-5 ring-1 ring-line lg:sticky lg:top-6">
              {mensagens.map((m, i) => (
                <li key={i} className={m.papel === "user" ? "text-right" : ""}>
                  <p
                    className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-left ${
                      m.papel === "user" ? "bg-brand text-white" : "bg-ink/[0.05]"
                    }`}
                  >
                    <span className="sr-only">{m.papel === "user" ? "Visitante: " : "Assistente: "}</span>
                    {m.conteudo}
                  </p>
                  <span className="mt-1 block text-xs text-muted">
                    {m.papel === "user" ? "Visitante" : "Assistente"} · {data(m.criadaEm)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}
