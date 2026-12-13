import { Logger } from '@nestjs/common';
import { PGlite } from '@electric-sql/pglite';
import type { ModeloIA } from '../chat/modelo.js';
import type { WhatsAppCliente } from './whatsapp.cliente.js';
import { WhatsAppRepository } from './whatsapp.repository.js';
import { mascarar, WhatsAppService } from './whatsapp.service.js';

const NUMERO_ID = '111';
const CLIENTE = '244900001234';

function evento(valor: Record<string, unknown>, numeroId = NUMERO_ID) {
  return {
    object: 'whatsapp_business_account',
    entry: [
      {
        id: 'WABA',
        changes: [
          {
            field: 'messages',
            value: {
              messaging_product: 'whatsapp',
              metadata: { phone_number_id: numeroId },
              ...valor,
            },
          },
        ],
      },
    ],
  };
}

function mensagemTexto(id: string, corpo: string, de = CLIENTE) {
  return evento({
    contacts: [{ wa_id: de, profile: { name: 'Cliente Teste' } }],
    messages: [
      { id, from: de, timestamp: '1', type: 'text', text: { body: corpo } },
    ],
  });
}

function estado(
  id: string,
  status: string,
  extra: Record<string, unknown> = {},
) {
  return evento({
    statuses: [{ id, status, timestamp: '1', recipient_id: CLIENTE, ...extra }],
  });
}

describe('WhatsAppService', () => {
  let pg: PGlite;
  let repo: WhatsAppRepository;
  let enviarTexto: ReturnType<typeof vi.fn>;
  let responderIA: ReturnType<typeof vi.fn>;
  let service: WhatsAppService;
  let registos: string[];

  beforeEach(async () => {
    process.env.WHATSAPP_PHONE_NUMBER_ID = NUMERO_ID;
    pg = new PGlite();
    repo = new WhatsAppRepository(pg);
    await repo.onModuleInit();
    enviarTexto = vi.fn().mockResolvedValue({ wamid: 'wamid.RESPOSTA' });
    responderIA = vi
      .fn()
      .mockResolvedValue({
        texto: 'Olá! Como podemos ajudar?',
        motivo: 'stop',
      });
    service = new WhatsAppService(
      repo,
      { enviarTexto } as unknown as WhatsAppCliente,
      { responder: responderIA } as unknown as ModeloIA,
    );

    // Captura tudo o que vai para os registos
    registos = [];
    const capturar = (m: unknown) => void registos.push(String(m));
    vi.spyOn(Logger.prototype, 'log').mockImplementation(capturar);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(capturar);
    vi.spyOn(Logger.prototype, 'error').mockImplementation(capturar);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_RESPOSTA_AUTOMATICA;
    await pg.close();
  });

  it('guarda o contacto e a mensagem de texto recebida', async () => {
    await service.processar(mensagemTexto('wamid.A', 'Quanto custa um site?'));

    expect(await repo.listar()).toMatchObject([
      { waId: CLIENTE, nome: 'Cliente Teste', totalMensagens: 1 },
    ]);
    expect(await repo.mensagens(CLIENTE)).toMatchObject([
      {
        wamid: 'wamid.A',
        direcao: 'recebida',
        tipo: 'text',
        conteudo: 'Quanto custa um site?',
      },
    ]);
  });

  it('ignora eventos repetidos pela Meta', async () => {
    await service.processar(mensagemTexto('wamid.A', 'Olá'));
    await service.processar(mensagemTexto('wamid.A', 'Olá'));

    expect(await repo.mensagens(CLIENTE)).toHaveLength(1);
  });

  it('regista mensagens que não são texto sem conteúdo', async () => {
    await service.processar(
      evento({
        messages: [
          {
            id: 'wamid.IMG',
            from: CLIENTE,
            type: 'image',
            image: { id: 'media' },
          },
        ],
      }),
    );

    expect(await repo.mensagens(CLIENTE)).toMatchObject([
      { tipo: 'image', conteudo: null },
    ]);
  });

  it('ignora eventos de outro número e mensagens mal formadas', async () => {
    await service.processar(
      evento(
        {
          messages: [
            {
              id: 'wamid.X',
              from: CLIENTE,
              type: 'text',
              text: { body: 'Olá' },
            },
          ],
        },
        '999',
      ),
    );
    await service.processar(
      evento({
        messages: [{ id: 'wamid.B', from: 'não é número', type: 'text' }],
      }),
    );
    await service.processar(
      evento({ messages: [null, 'lixo', { from: CLIENTE }] }),
    );
    await service.processar({
      object: 'whatsapp_business_account',
      entry: [{ changes: 'lixo' }],
    });
    await service.processar('lixo');

    expect(await repo.listar()).toEqual([]);
  });

  it('atualiza o estado das mensagens enviadas e ignora estados repetidos', async () => {
    await service.enviar(CLIENTE, 'Olá');
    await service.processar(estado('wamid.RESPOSTA', 'delivered'));
    await service.processar(estado('wamid.RESPOSTA', 'read'));
    // Estados repetidos ou atrasados não fazem o estado recuar
    await service.processar(estado('wamid.RESPOSTA', 'delivered'));
    await service.processar(estado('wamid.RESPOSTA', 'sent'));

    expect(await repo.mensagens(CLIENTE)).toMatchObject([
      {
        wamid: 'wamid.RESPOSTA',
        direcao: 'enviada',
        conteudo: 'Olá',
        estado: 'read',
      },
    ]);
  });

  it('não responde automaticamente quando WHATSAPP_RESPOSTA_AUTOMATICA não está ligada', async () => {
    await service.processar(mensagemTexto('wamid.A', 'Olá'));

    expect(responderIA).not.toHaveBeenCalled();
    expect(enviarTexto).not.toHaveBeenCalled();
  });

  it('responde com IA e guarda a resposta quando a resposta automática está ligada', async () => {
    process.env.WHATSAPP_RESPOSTA_AUTOMATICA = 'true';
    await service.processar(mensagemTexto('wamid.A', 'Olá'));

    expect(responderIA.mock.calls[0][0].slice(1)).toEqual([
      { role: 'user', content: 'Olá' },
    ]);
    expect(enviarTexto).toHaveBeenCalledWith(
      CLIENTE,
      'Olá! Como podemos ajudar?',
    );
    expect((await repo.mensagens(CLIENTE)).map((m) => m.direcao)).toEqual([
      'recebida',
      'enviada',
    ]);
  });

  it('os registos nunca incluem o conteúdo nem o número completo', async () => {
    process.env.WHATSAPP_RESPOSTA_AUTOMATICA = 'true';
    enviarTexto.mockRejectedValue(
      new Error('Erro 400 da WhatsApp Cloud API (código 131047)'),
    );
    await service.processar(mensagemTexto('wamid.A', 'O meu NIF é 123456789'));
    await service.processar(
      estado('wamid.Z', 'failed', { errors: [{ code: 131026, title: 'x' }] }),
    );

    expect(registos.length).toBeGreaterThan(0);
    for (const r of registos) {
      expect(r).not.toContain('123456789');
      expect(r).not.toContain(CLIENTE);
    }
    expect(registos.join('\n')).toContain(mascarar(CLIENTE));
  });

  it('um erro numa mensagem não impede as outras do mesmo evento', async () => {
    process.env.WHATSAPP_RESPOSTA_AUTOMATICA = 'true';
    responderIA.mockRejectedValueOnce(new Error('falhou'));
    await service.processar(
      evento({
        messages: [
          {
            id: 'wamid.1',
            from: CLIENTE,
            type: 'text',
            text: { body: 'primeira' },
          },
          {
            id: 'wamid.2',
            from: CLIENTE,
            type: 'text',
            text: { body: 'segunda' },
          },
        ],
      }),
    );

    expect(
      (await repo.mensagens(CLIENTE)).filter((m) => m.direcao === 'recebida'),
    ).toHaveLength(2);
  });

  it('elimina o contacto e todo o histórico', async () => {
    await service.processar(mensagemTexto('wamid.A', 'Olá'));
    await service.enviar(CLIENTE, 'Resposta');

    expect(await repo.eliminar(CLIENTE)).toBe(true);
    expect(await repo.existe(CLIENTE)).toBe(false);
    expect(await repo.mensagens(CLIENTE)).toEqual([]);
    expect(await repo.eliminar(CLIENTE)).toBe(false);
  });
});
