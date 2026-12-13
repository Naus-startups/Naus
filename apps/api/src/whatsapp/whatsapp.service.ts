import { Injectable, Logger } from '@nestjs/common';
import { INSTRUCOES } from '../chat/conhecimento.js';
import { ErroModelo, MensagemModelo, ModeloIA } from '../chat/modelo.js';
import { WhatsAppCliente } from './whatsapp.cliente.js';
import { WhatsAppRepository } from './whatsapp.repository.js';

// Limite de texto do WhatsApp; nada maior é guardado nem enviado.
export const MAX_TEXTO = 4096;
// Mensagens do histórico enviadas ao modelo quando a resposta automática está ligada.
const HISTORICO_IA = 20;

const ESTADOS = new Set(['sent', 'delivered', 'read', 'failed']);

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | undefined =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : undefined;
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const texto = (v: unknown): string | undefined =>
  typeof v === 'string' && v ? v : undefined;

// Mostra só os últimos 4 dígitos nos registos.
export function mascarar(numero: string): string {
  return `***${numero.slice(-4)}`;
}

// Estrutura mínima de um evento da WhatsApp Cloud API.
export function eventoValido(body: unknown): boolean {
  const b = obj(body);
  return b?.object === 'whatsapp_business_account' && Array.isArray(b.entry);
}

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    private readonly repo: WhatsAppRepository,
    private readonly cliente: WhatsAppCliente,
    private readonly modelo: ModeloIA,
  ) {}

  // Processa um evento já autenticado. Nunca lança: um erro num item não impede os outros.
  async processar(body: unknown) {
    if (!eventoValido(body)) return;
    const numeroId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    for (const entrada of lista(obj(body)?.entry)) {
      for (const alteracao of lista(obj(entrada)?.changes)) {
        const a = obj(alteracao);
        const valor = obj(a?.value);
        if (a?.field !== 'messages' || !valor) continue;

        // Ignora eventos de outros números ligados à mesma app
        const destino = texto(obj(valor.metadata)?.phone_number_id);
        if (numeroId && destino !== numeroId) continue;

        const nomes = new Map<string, string>();
        for (const c of lista(valor.contacts)) {
          const waId = texto(obj(c)?.wa_id);
          const nome = texto(obj(obj(c)?.profile)?.name);
          if (waId && nome) nomes.set(waId, nome.slice(0, 200));
        }

        for (const m of lista(valor.messages)) {
          await this.seguro('mensagem', () =>
            this.mensagemRecebida(obj(m), nomes),
          );
        }
        for (const s of lista(valor.statuses)) {
          await this.seguro('estado', () => this.estado(obj(s)));
        }
      }
    }
  }

  // Envia um texto ao contacto e guarda-o no histórico.
  async enviar(waId: string, conteudo: string) {
    const corpo = conteudo.slice(0, MAX_TEXTO);
    const { wamid } = await this.cliente.enviarTexto(waId, corpo);
    await this.repo.adicionarMensagem({
      waId,
      wamid,
      direcao: 'enviada',
      tipo: 'text',
      conteudo: corpo,
      estado: 'accepted',
    });
    return { wamid };
  }

  private async mensagemRecebida(
    m: Obj | undefined,
    nomes: Map<string, string>,
  ) {
    const wamid = texto(m?.id);
    const de = texto(m?.from);
    const tipo = texto(m?.type) ?? 'desconhecido';
    if (!wamid || !de || !/^\d{6,20}$/.test(de)) return;
    if (!(await this.repo.registarEvento(`msg:${wamid}`))) return;

    // Só o texto é guardado; outros tipos (imagem, áudio, ...) ficam registados sem conteúdo.
    const corpo =
      tipo === 'text'
        ? (texto(obj(m?.text)?.body)?.slice(0, MAX_TEXTO) ?? null)
        : null;

    await this.repo.guardarContacto(de, nomes.get(de) ?? null);
    await this.repo.adicionarMensagem({
      waId: de,
      wamid,
      direcao: 'recebida',
      tipo,
      conteudo: corpo,
    });
    this.logger.log(`Mensagem recebida (${tipo}) de ${mascarar(de)}`);

    if (corpo && process.env.WHATSAPP_RESPOSTA_AUTOMATICA === 'true') {
      await this.responderComIA(de);
    }
  }

  private async estado(s: Obj | undefined) {
    const wamid = texto(s?.id);
    const estado = texto(s?.status);
    if (!wamid || !estado || !ESTADOS.has(estado)) return;
    if (!(await this.repo.registarEvento(`estado:${wamid}:${estado}`))) return;

    await this.repo.atualizarEstado(wamid, estado);
    if (estado === 'failed') {
      const codigos = lista(s?.errors)
        .map((e) => obj(e)?.code)
        .filter((c) => c !== undefined);
      this.logger.warn(
        `Falha na entrega de uma mensagem (códigos: ${codigos.join(', ') || '?'})`,
      );
    }
  }

  // Desligada por defeito (WHATSAPP_RESPOSTA_AUTOMATICA). Usa o mesmo modelo e instruções do chat do site.
  private async responderComIA(waId: string) {
    const historico = (await this.repo.mensagens(waId))
      .filter((m) => m.conteudo)
      .slice(-HISTORICO_IA);
    const mensagens: MensagemModelo[] = [
      { role: 'system', content: INSTRUCOES },
      ...historico.map((m) => ({
        role:
          m.direcao === 'recebida' ? ('user' as const) : ('assistant' as const),
        content: m.conteudo!,
      })),
    ];
    const r = await this.modelo.responder(mensagens);
    if (r.motivo === 'content_filter' || !r.texto) return;
    await this.enviar(waId, r.texto);
  }

  private async seguro(tipo: string, tarefa: () => Promise<void>) {
    try {
      await tarefa();
    } catch (erro) {
      // Sem detalhes que possam repetir números ou conteúdo (a resposta do fornecedor de IA fica de fora).
      const motivo =
        erro instanceof ErroModelo
          ? `fornecedor de IA respondeu ${erro.status ?? 'sem estado'}`
          : erro instanceof Error
            ? erro.message
            : 'desconhecido';
      this.logger.error(`Erro ao processar ${tipo} do WhatsApp: ${motivo}`);
    }
  }
}
