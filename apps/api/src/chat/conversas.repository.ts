import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Injectable, OnModuleDestroy } from '@nestjs/common';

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

@Injectable()
export class ConversasRepository implements OnModuleDestroy {
  private readonly db: DatabaseSync;

  constructor() {
    const caminho = process.env.DB_PATH ?? 'data/naus.db';
    if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
    this.db = new DatabaseSync(caminho);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS conversas (
        id TEXT PRIMARY KEY,
        criada_em TEXT NOT NULL,
        atualizada_em TEXT NOT NULL,
        pagina TEXT
      );
      CREATE TABLE IF NOT EXISTS mensagens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversa_id TEXT NOT NULL REFERENCES conversas(id),
        papel TEXT NOT NULL CHECK (papel IN ('user', 'assistant')),
        conteudo TEXT NOT NULL,
        criada_em TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS mensagens_conversa ON mensagens(conversa_id, id);
    `);
  }

  onModuleDestroy() {
    this.db.close();
  }

  criar(pagina: string | null): string {
    const id = randomUUID();
    const agora = new Date().toISOString();
    this.db
      .prepare('INSERT INTO conversas (id, criada_em, atualizada_em, pagina) VALUES (?, ?, ?, ?)')
      .run(id, agora, agora, pagina);
    return id;
  }

  existe(id: string): boolean {
    return this.db.prepare('SELECT 1 FROM conversas WHERE id = ?').get(id) !== undefined;
  }

  adicionar(conversaId: string, papel: Papel, conteudo: string) {
    const agora = new Date().toISOString();
    this.db
      .prepare('INSERT INTO mensagens (conversa_id, papel, conteudo, criada_em) VALUES (?, ?, ?, ?)')
      .run(conversaId, papel, conteudo, agora);
    this.db.prepare('UPDATE conversas SET atualizada_em = ? WHERE id = ?').run(agora, conversaId);
  }

  mensagens(conversaId: string): Mensagem[] {
    return this.db
      .prepare(
        'SELECT papel, conteudo, criada_em AS criadaEm FROM mensagens WHERE conversa_id = ? ORDER BY id',
      )
      .all(conversaId) as unknown as Mensagem[];
  }

  listar(): ResumoConversa[] {
    return this.db
      .prepare(
        `SELECT c.id, c.criada_em AS criadaEm, c.atualizada_em AS atualizadaEm, c.pagina,
                (SELECT COUNT(*) FROM mensagens m WHERE m.conversa_id = c.id) AS totalMensagens,
                (SELECT conteudo FROM mensagens m WHERE m.conversa_id = c.id AND m.papel = 'user'
                 ORDER BY m.id LIMIT 1) AS primeiraPergunta
           FROM conversas c
          ORDER BY c.atualizada_em DESC
          LIMIT 500`,
      )
      .all() as unknown as ResumoConversa[];
  }
}
