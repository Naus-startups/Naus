import { createHmac } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PGlite } from '@electric-sql/pglite';
import { BASE_DADOS } from '../chat/conversas.repository.js';
import { WhatsAppModule } from './whatsapp.module.js';

// Pedidos HTTP reais ao módulo, com o mesmo `rawBody: true` de main.ts e PostgreSQL em memória.
describe('Webhook do WhatsApp (HTTP)', () => {
  let pg: PGlite;
  let app: INestApplication;
  let base: string;

  const assinar = (corpo: string) =>
    'sha256=' +
    createHmac('sha256', 'segredo-da-app').update(corpo).digest('hex');

  beforeAll(async () => {
    process.env.WHATSAPP_VERIFY_TOKEN = 'token-de-verificacao';
    process.env.WHATSAPP_APP_SECRET = 'segredo-da-app';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '111';
    process.env.ADMIN_TOKEN = 'admin';
    pg = new PGlite();
    const modulo = await Test.createTestingModule({ imports: [WhatsAppModule] })
      .overrideProvider(BASE_DADOS)
      .useValue({ query: pg.query.bind(pg), end: () => pg.close() })
      .compile();
    app = modulo.createNestApplication({ rawBody: true, logger: false });
    await app.listen(0);
    base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await app.close();
    for (const v of [
      'WHATSAPP_VERIFY_TOKEN',
      'WHATSAPP_APP_SECRET',
      'WHATSAPP_PHONE_NUMBER_ID',
      'ADMIN_TOKEN',
    ]) {
      delete process.env[v];
    }
  });

  it('GET devolve o challenge só com o verify token certo', async () => {
    const ok = await fetch(
      `${base}/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=token-de-verificacao&hub.challenge=987`,
    );
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe('987');

    const errado = await fetch(
      `${base}/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=x&hub.challenge=1`,
    );
    expect(errado.status).toBe(403);
  });

  it('POST aceita eventos assinados, recusa os outros e guarda a mensagem', async () => {
    const corpo = JSON.stringify({
      object: 'whatsapp_business_account',
      entry: [
        {
          changes: [
            {
              field: 'messages',
              value: {
                metadata: { phone_number_id: '111' },
                messages: [
                  {
                    id: 'wamid.HTTP',
                    from: '244900001234',
                    type: 'text',
                    text: { body: 'Olá' },
                  },
                ],
              },
            },
          ],
        },
      ],
    });
    const enviar = (assinatura?: string) =>
      fetch(`${base}/whatsapp/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(assinatura ? { 'X-Hub-Signature-256': assinatura } : {}),
        },
        body: corpo,
      });

    expect((await enviar()).status).toBe(401);
    expect((await enviar(assinar(corpo + ' '))).status).toBe(401);
    expect((await enviar(assinar(corpo))).status).toBe(200);

    // O processamento corre depois da resposta; espera que a mensagem apareça no painel
    const admin = { headers: { Authorization: 'Bearer admin' } };
    await vi.waitFor(async () => {
      const r = await fetch(
        `${base}/admin/whatsapp/contactos/244900001234`,
        admin,
      );
      expect(r.status).toBe(200);
    });

    expect((await fetch(`${base}/admin/whatsapp/contactos`)).status).toBe(401);
    const apagar = await fetch(
      `${base}/admin/whatsapp/contactos/244900001234`,
      { method: 'DELETE', ...admin },
    );
    expect(apagar.status).toBe(204);
    expect(
      (await fetch(`${base}/admin/whatsapp/contactos/244900001234`, admin))
        .status,
    ).toBe(404);
  });
});
