import { Module } from '@nestjs/common';
import { ChatModule } from '../chat/chat.module.js';
import {
  AdminWhatsAppController,
  WhatsAppWebhookController,
} from './whatsapp.controller.js';
import { WhatsAppCliente } from './whatsapp.cliente.js';
import { WhatsAppRepository } from './whatsapp.repository.js';
import { WhatsAppService } from './whatsapp.service.js';

// Webhook da WhatsApp Cloud API. Reutiliza a base de dados (Neon) e o ModeloIA do ChatModule.
@Module({
  imports: [ChatModule],
  controllers: [WhatsAppWebhookController, AdminWhatsAppController],
  providers: [WhatsAppService, WhatsAppRepository, WhatsAppCliente],
})
export class WhatsAppModule {}
