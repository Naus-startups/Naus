import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { ChatService, MAX_PERGUNTAS } from './chat.service.js';
import { PGlite } from '@electric-sql/pglite';
import { ConversasRepository } from './conversas.repository.js';
import { ModeloIA } from './modelo.js';

function respostaModelo(texto: string, motivo = 'stop') {
  return { texto, motivo };
}

describe('ChatService', () => {
  let pg: PGlite;
  let repo: ConversasRepository;
  let create: ReturnType<typeof vi.fn>;
  let service: ChatService;

  beforeEach(async () => {
    // PostgreSQL em memória, com o mesmo SQL que corre no Neon
    pg = new PGlite();
    repo = new ConversasRepository(pg);
    await repo.onModuleInit();
    create = vi.fn().mockResolvedValue(respostaModelo('Fazemos sites, apps e sistemas.'));
    const modelo = { responder: create } as unknown as ModeloIA;
    service = new ChatService(repo, modelo);
  });

  afterEach(() => pg.close());

  it('cria uma conversa e guarda a pergunta e a resposta', async () => {
    const r = await service.responder({ mensagem: '  O que fazem?  ', pagina: '/' });

    expect(r.resposta).toBe('Fazemos sites, apps e sistemas.');
    expect((await repo.mensagens(r.conversaId)).map((m) => [m.papel, m.conteudo])).toEqual([
      ['user', 'O que fazem?'],
      ['assistant', 'Fazemos sites, apps e sistemas.'],
    ]);
    expect((await repo.listar())[0]).toMatchObject({ id: r.conversaId, pagina: '/', totalMensagens: 2 });
  });

  it('envia o histórico guardado ao continuar a mesma conversa', async () => {
    const { conversaId } = await service.responder({ mensagem: 'Olá' });
    await service.responder({ conversaId, mensagem: 'E apps?' });

    const [sistema, ...mensagens] = create.mock.calls[1][0];
    expect(sistema.role).toBe('system');
    expect(mensagens).toEqual([
      { role: 'user', content: 'Olá' },
      { role: 'assistant', content: 'Fazemos sites, apps e sistemas.' },
      { role: 'user', content: 'E apps?' },
    ]);
  });

  it('ignora um conversaId desconhecido e cria uma conversa nova', async () => {
    const r = await service.responder({ conversaId: 'inventado', mensagem: 'Olá' });
    expect(r.conversaId).not.toBe('inventado');
  });

  it('rejeita mensagens vazias ou longas sem chamar o modelo', async () => {
    await expect(service.responder({ mensagem: '   ' })).rejects.toThrow(BadRequestException);
    await expect(service.responder({ mensagem: 'a'.repeat(1001) })).rejects.toThrow(
      BadRequestException,
    );
    expect(create).not.toHaveBeenCalled();
  });

  it('sugere o WhatsApp quando o modelo bloqueia a resposta', async () => {
    create.mockResolvedValueOnce(respostaModelo('', 'content_filter'));
    const r = await service.responder({ mensagem: 'Olá' });
    expect(r.resposta).toContain('WhatsApp');
  });

  it('devolve 503 quando o fornecedor de IA falha, mas guarda a pergunta', async () => {
    create.mockRejectedValueOnce(new Error('rede'));
    await expect(service.responder({ mensagem: 'Olá' })).rejects.toThrow(
      ServiceUnavailableException,
    );
    expect((await repo.listar())[0].primeiraPergunta).toBe('Olá');
  });

  it('marca a conversa como terminada na última pergunta', async () => {
    let r = await service.responder({ mensagem: 'Pergunta 1' });
    expect(r.terminada).toBe(false);
    for (let i = 2; i <= MAX_PERGUNTAS; i++) {
      r = await service.responder({ conversaId: r.conversaId, mensagem: `Pergunta ${i}` });
    }
    expect(r.terminada).toBe(true);
    expect(create).toHaveBeenCalledTimes(MAX_PERGUNTAS);
  });

  it('não responde a mais perguntas numa conversa terminada', async () => {
    const id = await repo.criar(null);
    for (let i = 0; i < MAX_PERGUNTAS; i++) {
      await repo.adicionar(id, 'user', 'x');
      await repo.adicionar(id, 'assistant', 'y');
    }

    const r = await service.responder({ conversaId: id, mensagem: 'Mais uma' });
    expect(r).toMatchObject({ conversaId: id, terminada: true });
    expect(r.resposta).toContain('WhatsApp');
    expect(create).not.toHaveBeenCalled();
  });
});
