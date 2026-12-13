import { Inject, Module, OnModuleDestroy } from '@nestjs/common';
import pg from 'pg';
import { ThrottlerModule } from '@nestjs/throttler';
import { AdminConversasController, ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { BASE_DADOS, ConversasRepository } from './conversas.repository.js';
import { ModeloIA } from './modelo.js';
import { RetencaoConversas } from './retencao.service.js';

@Module({
  imports: [
    // Cada visitante pode enviar até 10 mensagens por minuto.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
  ],
  controllers: [ChatController, AdminConversasController],
  providers: [
    ChatService,
    ConversasRepository,
    // Eliminação automática das conversas antigas; desligada sem CHAT_RETENCAO_DIAS
    RetencaoConversas,
    // Base de dados no Neon (PostgreSQL), ligada por DATABASE_URL
    {
      provide: BASE_DADOS,
      useFactory: () => {
        const ligacao = process.env.DATABASE_URL;
        if (!ligacao) {
          throw new Error('Falta DATABASE_URL no .env (endereço de ligação do Neon).');
        }
        return new pg.Pool({ connectionString: ligacao, max: 5 });
      },
    },
    // Lê AI_BASE_URL, AI_API_KEY e CHAT_MODEL do ambiente.
    ModeloIA,
  ],
  // Partilhados com o WhatsAppModule (mesma base de dados e mesmo fornecedor de IA)
  exports: [BASE_DADOS, ModeloIA],
})
export class ChatModule implements OnModuleDestroy {
  constructor(@Inject(BASE_DADOS) private readonly db: pg.Pool) {}

  // Fecha as ligações ao Neon quando a API pára
  async onModuleDestroy() {
    await this.db.end();
  }
}
