import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AdminGuard } from './admin.guard.js';
import { ChatService } from './chat.service.js';
import { ConversasRepository } from './conversas.repository.js';

@Controller('chat')
@UseGuards(ThrottlerGuard)
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post()
  @HttpCode(200)
  responder(@Body() body: unknown) {
    const { conversaId, mensagem, pagina } = (body ?? {}) as Record<string, unknown>;
    if (typeof mensagem !== 'string') throw new BadRequestException('Falta a mensagem.');
    return this.chat.responder({
      mensagem,
      conversaId: typeof conversaId === 'string' ? conversaId : undefined,
      pagina: typeof pagina === 'string' ? pagina : undefined,
    });
  }
}

// Limite geral de pedidos por IP (o painel pede a lista e cada conversa aberta), contado antes
// de validar o token; as tentativas erradas são limitadas à parte pelo AdminGuard.
@Controller('admin/conversas')
@UseGuards(ThrottlerGuard, AdminGuard)
@Throttle({ default: { limit: 60, ttl: 60_000 } })
export class AdminConversasController {
  constructor(private readonly conversas: ConversasRepository) {}

  @Get()
  listar() {
    return this.conversas.listar();
  }

  @Get(':id')
  async ver(@Param('id') id: string) {
    if (!(await this.conversas.existe(id))) throw new NotFoundException();
    return { id, mensagens: await this.conversas.mensagens(id) };
  }
}
