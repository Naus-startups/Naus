import { randomUUID } from 'node:crypto';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

export type Papel = 'user' | 'assistant';

export interface Mensagem {
  papel: Papel;
  conteudo: string;
  criadaEm: string;
}

export interface ResumoConversa {
  id: string;
  criadaEm: string;
  atualizadaEm: string;
  pagina: string | null;
  totalMensagens: number;
  primeiraPergunta: string | null;
}

// Ligação ao PostgreSQL: um Pool do `pg` (Neon) em produção, o PGlite em memória nos testes.
export const BASE_DADOS = Symbol('BASE_DADOS');
export interface BaseDados {
  query<T>(sql: string, parametros?: unknown[]): Promise<{ rows: T[] }>;
}

export const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS conversas (
    id TEXT PRIMARY KEY,
    criada_em TIMESTAMPTZ NOT NULL,
    atualizada_em TIMESTAMPTZ NOT NULL,
    pagina TEXT
  );
  CREATE TABLE IF NOT EXISTS mensagens (
    id BIGSERIAL PRIMARY KEY,
    conversa_id TEXT NOT NULL REFERENCES conversas(id),
    papel TEXT NOT NULL CHECK (papel IN ('user', 'assistant')),
    conteudo TEXT NOT NULL,
    criada_em TIMESTAMPTZ NOT NULL
  );
  CREATE INDEX IF NOT EXISTS mensagens_conversa ON mensagens(conversa_id, id);
`;

// Datas em texto ISO, como antes (o painel /admin/conversas lê-as assim)
const iso = (coluna: string) => `to_char(${coluna} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

@Injectable()
export class ConversasRepository implements OnModuleInit {
  constructor(@Inject(BASE_DADOS) private readonly db: BaseDados) {}

  // Cria as tabelas no arranque, se ainda não existirem
  async onModuleInit() {
    for (const comando of ESQUEMA.split(';').filter((c) => c.trim())) {
      await this.db.query(comando);
    }
  }

  async criar(pagina: string | null): Promise<string> {
    const id = randomUUID();
    await this.db.query(
      'INSERT INTO conversas (id, criada_em, atualizada_em, pagina) VALUES ($1, now(), now(), $2)',
      [id, pagina],
    );
    return id;
  }

  async existe(id: string): Promise<boolean> {
    const { rows } = await this.db.query('SELECT 1 FROM conversas WHERE id = $1', [id]);
    return rows.length > 0;
  }

  async adicionar(conversaId: string, papel: Papel, conteudo: string) {
    await this.db.query(
      'INSERT INTO mensagens (conversa_id, papel, conteudo, criada_em) VALUES ($1, $2, $3, now())',
      [conversaId, papel, conteudo],
    );
    await this.db.query('UPDATE conversas SET atualizada_em = now() WHERE id = $1', [conversaId]);
  }

  async mensagens(conversaId: string): Promise<Mensagem[]> {
    const { rows } = await this.db.query<Mensagem>(
      `SELECT papel, conteudo, ${iso('criada_em')} AS "criadaEm"
         FROM mensagens WHERE conversa_id = $1 ORDER BY id`,
      [conversaId],
    );
    return rows;
  }

  // Apaga as conversas sem atividade há mais de `dias` dias, com as suas mensagens.
  // Só é chamado pela RetencaoConversas, quando CHAT_RETENCAO_DIAS está definido.
  async apagarAnteriores(dias: number): Promise<number> {
    const { rows } = await this.db.query<{ id: string }>(
      `WITH antigas AS (
         SELECT id FROM conversas WHERE atualizada_em < now() - make_interval(days => $1::int)
       ), apagadas AS (
         DELETE FROM mensagens WHERE conversa_id IN (SELECT id FROM antigas)
       )
       DELETE FROM conversas WHERE id IN (SELECT id FROM antigas) RETURNING id`,
      [dias],
    );
    return rows.length;
  }

  async listar(): Promise<ResumoConversa[]> {
    const { rows } = await this.db.query<ResumoConversa>(
      `SELECT c.id, ${iso('c.criada_em')} AS "criadaEm", ${iso('c.atualizada_em')} AS "atualizadaEm", c.pagina,
              (SELECT COUNT(*) FROM mensagens m WHERE m.conversa_id = c.id)::int AS "totalMensagens",
              (SELECT conteudo FROM mensagens m WHERE m.conversa_id = c.id AND m.papel = 'user'
                ORDER BY m.id LIMIT 1) AS "primeiraPergunta"
         FROM conversas c
        ORDER BY c.atualizada_em DESC, c.criada_em DESC
        LIMIT 500`,
    );
    return rows;
  }
}
