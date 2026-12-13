import { PGlite } from '@electric-sql/pglite';
import { ConversasRepository } from './conversas.repository.js';
import { lerDiasRetencao, RetencaoConversas } from './retencao.service.js';

describe('lerDiasRetencao', () => {
  it('fica desligada sem valor', () => {
    expect(lerDiasRetencao(undefined)).toBeNull();
    expect(lerDiasRetencao('')).toBeNull();
    expect(lerDiasRetencao('  ')).toBeNull();
  });

  it('aceita um número inteiro de dias', () => {
    expect(lerDiasRetencao('90')).toBe(90);
  });

  it('recusa valores inválidos', () => {
    for (const valor of ['0', '-5', '1.5', 'noventa']) {
      expect(() => lerDiasRetencao(valor)).toThrow(/CHAT_RETENCAO_DIAS/);
    }
  });
});

describe('Retenção das conversas', () => {
  let pg: PGlite;
  let repo: ConversasRepository;

  beforeEach(async () => {
    pg = new PGlite();
    repo = new ConversasRepository(pg);
    await repo.onModuleInit();
  });

  afterEach(async () => {
    delete process.env.CHAT_RETENCAO_DIAS;
    vi.restoreAllMocks();
    await pg.close();
  });

  // Cria uma conversa com uma mensagem e recua a última atividade `dias` dias
  async function conversa(dias: number) {
    const id = await repo.criar('/');
    await repo.adicionar(id, 'user', 'Olá');
    await pg.query(`UPDATE conversas SET atualizada_em = now() - make_interval(days => $1::int) WHERE id = $2`, [
      dias,
      id,
    ]);
    return id;
  }

  it('apaga só as conversas sem atividade há mais do prazo, com as suas mensagens', async () => {
    const antiga = await conversa(100);
    const recente = await conversa(10);

    expect(await repo.apagarAnteriores(90)).toBe(1);
    expect(await repo.existe(antiga)).toBe(false);
    expect(await repo.existe(recente)).toBe(true);
    expect(await repo.mensagens(antiga)).toEqual([]);
    expect(await repo.mensagens(recente)).toHaveLength(1);
  });

  it('não apaga nada quando CHAT_RETENCAO_DIAS está vazio', async () => {
    const antiga = await conversa(1000);
    const apagar = vi.spyOn(repo, 'apagarAnteriores');
    const retencao = new RetencaoConversas(repo);

    retencao.onApplicationBootstrap();
    retencao.onModuleDestroy();

    expect(apagar).not.toHaveBeenCalled();
    expect(await repo.existe(antiga)).toBe(true);
  });

  it('apaga no arranque quando o prazo está definido', async () => {
    process.env.CHAT_RETENCAO_DIAS = '30';
    const antiga = await conversa(31);
    const retencao = new RetencaoConversas(repo);
    const limpar = vi.spyOn(retencao, 'limpar');

    retencao.onApplicationBootstrap();
    retencao.onModuleDestroy();
    await limpar.mock.results[0].value;

    expect(limpar).toHaveBeenCalledWith(30);
    expect(await repo.existe(antiga)).toBe(false);
  });
});
