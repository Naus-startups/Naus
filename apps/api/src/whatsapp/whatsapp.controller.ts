import { timingSafeEqual } from 'node:crypto';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Header,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../chat/admin.guard.js';
import { AssinaturaMetaGuard } from './assinatura.guard.js';
import { eventoValido, WhatsAppService } from './whatsapp.service.js';
import { WhatsAppRepository } from './whatsapp.repository.js';

function iguais(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// Callback URL do webhook na Meta: https://<api>/whatsapp/webhook
@Controller('whatsapp/webhook')
export class WhatsAppWebhookController {
  constructor(private readonly whatsapp: WhatsAppService) {}

  // Verificação feita pela Meta ao guardar o Callback URL.
  @Get()
  @Header('Content-Type', 'text/plain')
  verificar(
    @Query('hub.mode') modo?: string,
    @Query('hub.verify_token') token?: string,
    @Query('hub.challenge') desafio?: string,
  ) {
    const esperado = process.env.WHATSAPP_VERIFY_TOKEN;
    if (
      !esperado ||
      modo !== 'subscribe' ||
      typeof token !== 'string' ||
      !iguais(token, esperado)
    ) {
      throw new ForbiddenException();
    }
    if (typeof desafio !== 'string' || !desafio)
      throw new BadRequestException();
    return desafio;
  }

  // Eventos (mensagens e estados). Responde logo à Meta; o processamento continua em segundo plano.
  @Post()
  @HttpCode(200)
  @UseGuards(AssinaturaMetaGuard)
  receber(@Body() body: unknown) {
    if (!eventoValido(body)) throw new BadRequestException();
    void this.whatsapp.processar(body);
    return { recebido: true };
  }
}

@Controller('admin/whatsapp/contactos')
@UseGuards(AdminGuard)
export class AdminWhatsAppController {
  constructor(private readonly repo: WhatsAppRepository) {}

  @Get()
  listar() {
    return this.repo.listar();
  }

  @Get(':waId')
  async ver(@Param('waId') waId: string) {
    if (!(await this.repo.existe(waId))) throw new NotFoundException();
    return { waId, mensagens: await this.repo.mensagens(waId) };
  }

  // Elimina o contacto e todo o histórico de mensagens.
  @Delete(':waId')
  @HttpCode(204)
  async eliminar(@Param('waId') waId: string) {
    if (!(await this.repo.eliminar(waId))) throw new NotFoundException();
  }
}
