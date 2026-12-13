import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { WhatsAppWebhookController } from './whatsapp.controller.js';
import { WhatsAppService } from './whatsapp.service.js';

describe('WhatsAppWebhookController', () => {
  let processar: ReturnType<typeof vi.fn>;
  let controller: WhatsAppWebhookController;

  beforeEach(() => {
    process.env.WHATSAPP_VERIFY_TOKEN = 'token-de-verificacao';
    processar = vi.fn().mockResolvedValue(undefined);
    controller = new WhatsAppWebhookController({
      processar,
    } as unknown as WhatsAppService);
  });

  afterEach(() => {
    delete process.env.WHATSAPP_VERIFY_TOKEN;
  });

  describe('GET (verificação)', () => {
    it('devolve o hub.challenge com o token certo', () => {
      expect(
        controller.verificar('subscribe', 'token-de-verificacao', '12345'),
      ).toBe('12345');
    });

    it('recusa token errado, modo errado ou token em falta', () => {
      expect(() => controller.verificar('subscribe', 'errado', '1')).toThrow(
        ForbiddenException,
      );
      expect(() =>
        controller.verificar('unsubscribe', 'token-de-verificacao', '1'),
      ).toThrow(ForbiddenException);
      expect(() => controller.verificar('subscribe', undefined, '1')).toThrow(
        ForbiddenException,
      );
    });

    it('recusa tudo se WHATSAPP_VERIFY_TOKEN não estiver definido', () => {
      delete process.env.WHATSAPP_VERIFY_TOKEN;
      expect(() => controller.verificar('subscribe', '', '1')).toThrow(
        ForbiddenException,
      );
    });

    it('recusa sem hub.challenge', () => {
      expect(() =>
        controller.verificar('subscribe', 'token-de-verificacao', undefined),
      ).toThrow(BadRequestException);
    });
  });

  describe('POST (eventos)', () => {
    it('responde logo e processa o evento em segundo plano', () => {
      // O processamento nunca termina: a resposta não pode ficar à espera dele
      processar.mockReturnValue(new Promise(() => {}));
      const evento = { object: 'whatsapp_business_account', entry: [] };

      expect(controller.receber(evento)).toEqual({ recebido: true });
      expect(processar).toHaveBeenCalledWith(evento);
    });

    it('recusa corpos que não são eventos do WhatsApp', () => {
      expect(() => controller.receber({ object: 'page', entry: [] })).toThrow(
        BadRequestException,
      );
      expect(() => controller.receber(null)).toThrow(BadRequestException);
      expect(processar).not.toHaveBeenCalled();
    });
  });
});
