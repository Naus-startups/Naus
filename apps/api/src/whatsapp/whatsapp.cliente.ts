import { Injectable } from '@nestjs/common';

export class ErroWhatsApp extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

// Envia mensagens pela WhatsApp Cloud API (Graph API da Meta).
// Lê WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID e WHATSAPP_GRAPH_VERSION do ambiente.
@Injectable()
export class WhatsAppCliente {
  async enviarTexto(
    para: string,
    texto: string,
  ): Promise<{ wamid: string | null }> {
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const numeroId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const versao = process.env.WHATSAPP_GRAPH_VERSION;
    if (!token || !numeroId || !versao) {
      throw new ErroWhatsApp(
        'Faltam WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID ou WHATSAPP_GRAPH_VERSION no .env.',
      );
    }

    const r = await fetch(
      `https://graph.facebook.com/${versao}/${numeroId}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: para,
          type: 'text',
          text: { body: texto },
        }),
        signal: AbortSignal.timeout(15_000),
      },
    );

    if (!r.ok) {
      // Só o código de erro da Meta, sem o corpo (pode repetir o número ou o texto).
      const dados = (await r.json().catch(() => ({}))) as {
        error?: { code?: number };
      };
      throw new ErroWhatsApp(
        `Erro ${r.status} da WhatsApp Cloud API (código ${dados.error?.code ?? '?'})`,
        r.status,
      );
    }

    const dados = (await r.json()) as { messages?: { id?: string }[] };
    return { wamid: dados.messages?.[0]?.id ?? null };
  }
}
