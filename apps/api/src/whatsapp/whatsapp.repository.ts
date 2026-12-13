import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { BASE_DADOS, type BaseDados } from '../chat/conversas.repository.js';

export type Direcao = 'recebida' | 'enviada';

export interface MensagemWhatsApp {
  wamid: string | null;
  direcao: Direcao;
  tipo: string;
  conteudo: string | null;
  estado: string | null;
  criadaEm: string;
}

export interface ResumoContacto {
  waId: string;
  nome: string | null;
  criadoEm: string;
  atualizadoEm: string;
  totalMensagens: number;
  ultimaMensagem: string | null;
}

export const ESQUEMA_WHATSAPP = `
  CREATE TABLE IF NOT EXISTS whatsapp_eventos (
    id TEXT PRIMARY KEY,
    recebido_em TIMESTAMPTZ NOT NULL
  );
  CREATE TABLE IF NOT EXISTS whatsapp_contactos (
    wa_id TEXT PRIMARY KEY,
    nome TEXT,
    criado_em TIMESTAMPTZ NOT NULL,
    atualizado_em TIMESTAMPTZ NOT NULL
  );
  CREATE TABLE IF NOT EXISTS whatsapp_mensagens (
    id BIGSERIAL PRIMARY KEY,
    wamid TEXT UNIQUE,
    wa_id TEXT NOT NULL REFERENCES whatsapp_contactos(wa_id) ON DELETE CASCADE,
    direcao TEXT NOT NULL CHECK (direcao IN ('recebida', 'enviada')),
    tipo TEXT NOT NULL,
    conteudo TEXT,
    estado TEXT,
    criada_em TIMESTAMPTZ NOT NULL
  );
  CREATE INDEX IF NOT EXISTS whatsapp_mensagens_contacto ON whatsapp_mensagens(wa_id, id);
`;

const iso = (coluna: string) =>
  `to_char(${coluna} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

@Injectable()
export class WhatsAppRepository implements OnModuleInit {
  constructor(@Inject(BASE_DADOS) private readonly db: BaseDados) {}

  async onModuleInit() {
    for (const comando of ESQUEMA_WHATSAPP.split(';').filter((c) => c.trim())) {
      await this.db.query(comando);
    }
  }

  // Regista o evento e devolve false se já tinha sido recebido (a Meta reenvia eventos).
  async registarEvento(id: string): Promise<boolean> {
    const { rows } = await this.db.query(
      'INSERT INTO whatsapp_eventos (id, recebido_em) VALUES ($1, now()) ON CONFLICT (id) DO NOTHING RETURNING id',
      [id],
    );
    return rows.length > 0;
  }

  async guardarContacto(waId: string, nome: string | null) {
    await this.db.query(
      `INSERT INTO whatsapp_contactos (wa_id, nome, criado_em, atualizado_em) VALUES ($1, $2, now(), now())
       ON CONFLICT (wa_id) DO UPDATE SET nome = COALESCE(EXCLUDED.nome, whatsapp_contactos.nome), atualizado_em = now()`,
      [waId, nome],
    );
  }

  async adicionarMensagem(m: {
    waId: string;
    wamid: string | null;
    direcao: Direcao;
    tipo: string;
    conteudo: string | null;
    estado?: string | null;
  }) {
    await this.guardarContacto(m.waId, null);
    await this.db.query(
      `INSERT INTO whatsapp_mensagens (wamid, wa_id, direcao, tipo, conteudo, estado, criada_em)
       VALUES ($1, $2, $3, $4, $5, $6, now()) ON CONFLICT (wamid) DO NOTHING`,
      [m.wamid, m.waId, m.direcao, m.tipo, m.conteudo, m.estado ?? null],
    );
  }

  // Os estados só avançam (accepted → sent → delivered → read); um estado atrasado não faz recuar.
  // 'failed' não está na ordem e é sempre aplicado.
  async atualizarEstado(wamid: string, estado: string) {
    await this.db.query(
      `UPDATE whatsapp_mensagens SET estado = $2::text
        WHERE wamid = $1
          AND COALESCE(array_position(ARRAY['accepted', 'sent', 'delivered', 'read'], estado), 0)
            < COALESCE(array_position(ARRAY['accepted', 'sent', 'delivered', 'read'], $2::text), 99)`,
      [wamid, estado],
    );
  }

  async mensagens(waId: string): Promise<MensagemWhatsApp[]> {
    const { rows } = await this.db.query<MensagemWhatsApp>(
      `SELECT wamid, direcao, tipo, conteudo, estado, ${iso('criada_em')} AS "criadaEm"
         FROM whatsapp_mensagens WHERE wa_id = $1 ORDER BY id`,
      [waId],
    );
    return rows;
  }

  async existe(waId: string): Promise<boolean> {
    const { rows } = await this.db.query(
      'SELECT 1 FROM whatsapp_contactos WHERE wa_id = $1',
      [waId],
    );
    return rows.length > 0;
  }

  async listar(): Promise<ResumoContacto[]> {
    const { rows } = await this.db.query<ResumoContacto>(
      `SELECT c.wa_id AS "waId", c.nome, ${iso('c.criado_em')} AS "criadoEm", ${iso('c.atualizado_em')} AS "atualizadoEm",
              (SELECT COUNT(*) FROM whatsapp_mensagens m WHERE m.wa_id = c.wa_id)::int AS "totalMensagens",
              (SELECT conteudo FROM whatsapp_mensagens m WHERE m.wa_id = c.wa_id ORDER BY m.id DESC LIMIT 1) AS "ultimaMensagem"
         FROM whatsapp_contactos c
        ORDER BY c.atualizado_em DESC
        LIMIT 500`,
    );
    return rows;
  }

  // Elimina o contacto e todo o seu histórico (as mensagens caem por ON DELETE CASCADE).
  async eliminar(waId: string): Promise<boolean> {
    const { rows } = await this.db.query(
      'DELETE FROM whatsapp_contactos WHERE wa_id = $1 RETURNING wa_id',
      [waId],
    );
    return rows.length > 0;
  }
}
