import Anthropic from '@anthropic-ai/sdk';
import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { INSTRUCOES } from './conhecimento.js';
import { ConversasRepository } from './conversas.repository.js';

export const MAX_CARACTERES = 1000;
// Cada conversa responde no máximo a este número de perguntas; depois disso o
// visitante é convidado a entrar em contacto ou a iniciar uma conversa nova.
export const MAX_PERGUNTAS = 4;

const SEM_RESPOSTA =
  'Não consigo responder a isso por aqui. Fale com a nossa equipa pelo WhatsApp e respondemos rapidamente.';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private readonly modelo = process.env.CHAT_MODEL ?? 'claude-opus-5';

  constructor(
    private readonly conversas: ConversasRepository,
    private readonly anthropic: Anthropic,
  ) {}

  async responder(entrada: { conversaId?: string; mensagem: string; pagina?: string }) {
    const mensagem = entrada.mensagem.trim();
    if (!mensagem) throw new BadRequestException('A mensagem está vazia.');
    if (mensagem.length > MAX_CARACTERES) {
      throw new BadRequestException(`A mensagem tem mais de ${MAX_CARACTERES} caracteres.`);
    }

    const conversaId =
      entrada.conversaId && (await this.conversas.existe(entrada.conversaId))
        ? entrada.conversaId
        : await this.conversas.criar(entrada.pagina?.slice(0, 200) ?? null);

    const historico = await this.conversas.mensagens(conversaId);
    const perguntas = historico.filter((m) => m.papel === 'user').length + 1;
    if (perguntas > MAX_PERGUNTAS) {
      return {
        conversaId,
        resposta:
          'Esta conversa chegou ao fim. Entre em contacto connosco ou inicie uma conversa nova.',
        terminada: true,
      };
    }

    await this.conversas.adicionar(conversaId, 'user', mensagem);

    const mensagens: Anthropic.Beta.BetaMessageParam[] = [
      ...historico.map((m) => ({ role: m.papel, content: m.conteudo })),
      { role: 'user', content: mensagem },
    ];

    let resposta: string;
    try {
      const r = await this.anthropic.beta.messages.create({
        model: this.modelo,
        max_tokens: 4000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low' },
        system: [{ type: 'text', text: INSTRUCOES, cache_control: { type: 'ephemeral' } }],
        messages: mensagens,
      });

      const texto = r.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('')
        .trim();
      resposta = r.stop_reason === 'refusal' || !texto ? SEM_RESPOSTA : texto;
    } catch (erro) {
      if (erro instanceof Anthropic.RateLimitError) {
        this.logger.warn('Limite de pedidos da Anthropic atingido');
      } else if (erro instanceof Anthropic.APIError) {
        this.logger.error(`Erro da API Anthropic ${erro.status}: ${erro.message}`);
      } else {
        this.logger.error(erro);
      }
      throw new ServiceUnavailableException(
        'O assistente está indisponível de momento. Fale connosco pelo WhatsApp.',
      );
    }

    await this.conversas.adicionar(conversaId, 'assistant', resposta);
    return { conversaId, resposta, terminada: perguntas >= MAX_PERGUNTAS };
  }
}
