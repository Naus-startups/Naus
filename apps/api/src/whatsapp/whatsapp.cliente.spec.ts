import { ErroWhatsApp, WhatsAppCliente } from './whatsapp.cliente.js';

describe('WhatsAppCliente', () => {
  const cliente = new WhatsAppCliente();
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    process.env.WHATSAPP_ACCESS_TOKEN = 'token-teste';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '111';
    process.env.WHATSAPP_GRAPH_VERSION = 'v1.0';
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_GRAPH_VERSION;
  });

  it('envia o texto pela Graph API e devolve o id da mensagem', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ messages: [{ id: 'wamid.ENVIADA' }] }),
    );

    expect(await cliente.enviarTexto('244900000000', 'Olá')).toEqual({
      wamid: 'wamid.ENVIADA',
    });
    const [url, pedido] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://graph.facebook.com/v1.0/111/messages');
    expect((pedido.headers as Record<string, string>).Authorization).toBe(
      'Bearer token-teste',
    );
    expect(JSON.parse(pedido.body as string)).toMatchObject({
      messaging_product: 'whatsapp',
      to: '244900000000',
      type: 'text',
      text: { body: 'Olá' },
    });
  });

  it('lança um erro só com o estado e o código da Meta', async () => {
    fetchMock.mockResolvedValue(
      Response.json(
        { error: { code: 131047, message: 'detalhe com 244900000000' } },
        { status: 400 },
      ),
    );

    const erro = await cliente
      .enviarTexto('244900000000', 'Olá')
      .catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroWhatsApp);
    expect((erro as ErroWhatsApp).status).toBe(400);
    expect((erro as ErroWhatsApp).message).toContain('131047');
    expect((erro as ErroWhatsApp).message).not.toContain('244900000000');
  });

  it('não chama a API se faltar configuração', async () => {
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    await expect(cliente.enviarTexto('244900000000', 'Olá')).rejects.toThrow(
      ErroWhatsApp,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
