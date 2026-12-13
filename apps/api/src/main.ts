import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

// Carrega o .env local, se existir (em produção as variáveis vêm do ambiente).
try {
  process.loadEnvFile();
} catch {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
    // Guarda o corpo bruto em req.rawBody: o webhook do WhatsApp valida a assinatura sobre ele.
    rawBody: true,
  });
  // O site (apps/web) chama a API a partir do browser.
  app.enableCors({ origin: (process.env.WEB_ORIGIN ?? 'http://localhost:3000').split(',') });
  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
