import Anthropic from '@anthropic-ai/sdk';
import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AdminConversasController, ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { ConversasRepository } from './conversas.repository.js';

@Module({
  imports: [
    // Cada visitante pode enviar até 10 mensagens por minuto.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
  ],
  controllers: [ChatController, AdminConversasController],
  providers: [
    ChatService,
    ConversasRepository,
    // Lê ANTHROPIC_API_KEY do ambiente.
    { provide: Anthropic, useFactory: () => new Anthropic() },
  ],
})
export class ChatModule {}
