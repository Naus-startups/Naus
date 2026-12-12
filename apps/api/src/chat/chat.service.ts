import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { INSTRUCOES } from './conhecimento.js';
import { ConversasRepository } from './conversas.repository.js';
import { ErroModelo, MensagemModelo, ModeloIA } from './modelo.js';

export const MAX_CARACTERES = 1000;
// Cada conversa responde no máximo a este número de perguntas; depois disso o
// visitante é convidado a entrar em contacto ou a iniciar uma conversa nova.
export const MAX_PERGUNTAS = 10;

const SEM_RESPOSTA =
  'Não consigo responder a isso por aqui. Fale com a nossa equipa pelo WhatsApp e respondemos rapidamente.';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly conversas: ConversasRepository,
    private readonly modelo: ModeloIA,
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
          'Esta conversa chegou ao fim. Para continuar, fale connosco pelo WhatsApp.',
        terminada: true,
      };
    }

    await this.conversas.adicionar(conversaId, 'user', mensagem);

    const mensagens: MensagemModelo[] = [
      { role: 'system', content: INSTRUCOES },
      ...historico.map((m) => ({ role: m.papel, content: m.conteudo })),
      { role: 'user', content: mensagem },
    ];

    let resposta: string;
    try {
      const r = await this.modelo.responder(mensagens);
      resposta = r.motivo === 'content_filter' || !r.texto ? SEM_RESPOSTA : r.texto;
    } catch (erro) {
      if (erro instanceof ErroModelo && erro.status === 429) {
        this.logger.warn('Limite de pedidos do fornecedor de IA atingido');
      } else {
        this.logger.error(erro instanceof Error ? erro.message : erro);
      }
      throw new ServiceUnavailableException(
        'O assistente está indisponível de momento. Fale connosco pelo WhatsApp.',
      );
    }

    await this.conversas.adicionar(conversaId, 'assistant', resposta);
    return { conversaId, resposta, terminada: perguntas >= MAX_PERGUNTAS };
  }
}
