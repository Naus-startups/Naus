import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { ConversasRepository } from './conversas.repository.js';

const UM_DIA_MS = 24 * 60 * 60_000;

// Lê CHAT_RETENCAO_DIAS. Vazio ou ausente: null (eliminação desligada).
// Um valor inválido impede o arranque, para não ficar a apagar com um prazo errado.
export function lerDiasRetencao(valor = process.env.CHAT_RETENCAO_DIAS): number | null {
  if (!valor?.trim()) return null;
  const dias = Number(valor.trim());
  if (!Number.isInteger(dias) || dias < 1) {
    throw new Error('CHAT_RETENCAO_DIAS tem de ser um número inteiro de dias (1 ou mais), ou ficar vazio.');
  }
  return dias;
}

// Apaga as conversas do chat sem atividade há mais de CHAT_RETENCAO_DIAS dias:
// uma vez no arranque e depois uma vez por dia. Sem prazo definido, não faz nada.
@Injectable()
export class RetencaoConversas implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(RetencaoConversas.name);
  private temporizador?: NodeJS.Timeout;

  constructor(private readonly conversas: ConversasRepository) {}

  // Depois do onModuleInit do repositório, que cria as tabelas
  onApplicationBootstrap() {
    const dias = lerDiasRetencao();
    if (dias === null) {
      this.logger.log('Eliminação automática das conversas desligada (CHAT_RETENCAO_DIAS vazio).');
      return;
    }
    this.logger.log(`Conversas sem atividade há mais de ${dias} dias são apagadas uma vez por dia.`);
    void this.limpar(dias);
    this.temporizador = setInterval(() => void this.limpar(dias), UM_DIA_MS);
    this.temporizador.unref();
  }

  onModuleDestroy() {
    clearInterval(this.temporizador);
  }

  async limpar(dias: number) {
    try {
      const total = await this.conversas.apagarAnteriores(dias);
      if (total) this.logger.log(`${total} conversa(s) antiga(s) apagada(s).`);
    } catch (erro) {
      this.logger.error(`Erro ao apagar conversas antigas: ${erro instanceof Error ? erro.message : erro}`);
    }
  }
}
