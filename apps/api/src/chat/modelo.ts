import { Injectable } from '@nestjs/common';

export interface MensagemModelo {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface RespostaModelo {
  texto: string;
  // Motivo de paragem devolvido pelo fornecedor ('stop', 'length', 'content_filter', ...)
  motivo: string | null;
}

export class ErroModelo extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

// Cliente de qualquer API compatível com OpenAI (/chat/completions): Gemini, Groq,
// OpenAI, DeepSeek, OpenRouter, Ollama... O fornecedor escolhe-se no .env.
@Injectable()
export class ModeloIA {
  private readonly baseUrl = process.env.AI_BASE_URL?.replace(/\/+$/, '');
  private readonly chave = process.env.AI_API_KEY;
  private readonly modelo = process.env.CHAT_MODEL;

  async responder(mensagens: MensagemModelo[]): Promise<RespostaModelo> {
    if (!this.baseUrl || !this.modelo) {
      throw new ErroModelo('Faltam AI_BASE_URL ou CHAT_MODEL no .env.');
    }

    const r = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.chave ? { Authorization: `Bearer ${this.chave}` } : {}),
      },
      body: JSON.stringify({ model: this.modelo, messages: mensagens, max_tokens: 2000 }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!r.ok) {
      const detalhe = (await r.text().catch(() => '')).slice(0, 300);
      throw new ErroModelo(`Erro ${r.status} do fornecedor de IA: ${detalhe}`, r.status);
    }

    const dados = (await r.json()) as {
      choices?: { message?: { content?: string | null }; finish_reason?: string | null }[];
    };
    const escolha = dados.choices?.[0];
    return {
      texto: escolha?.message?.content?.trim() ?? '',
      motivo: escolha?.finish_reason ?? null,
    };
  }
}
