import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { ChatModule } from './chat/chat.module.js';
import { WhatsAppModule } from './whatsapp/whatsapp.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      // Desligado até OBSERVE_ENABLED=true: sem isto não regista nem envia nada.
      enabled: process.env.OBSERVE_ENABLED === 'true',
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api',
    }),
    ChatModule,
    WhatsAppModule,
  ],
})
export class AppModule {}
