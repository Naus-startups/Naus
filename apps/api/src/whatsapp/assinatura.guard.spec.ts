import { createHmac } from 'node:crypto';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AssinaturaMetaGuard } from './assinatura.guard.js';

const CORPO = Buffer.from('{"object":"whatsapp_business_account","entry":[]}');

function assinar(corpo: Buffer, segredo: string) {
  return 'sha256=' + createHmac('sha256', segredo).update(corpo).digest('hex');
}

function contexto(assinatura?: string, rawBody: Buffer | null = CORPO) {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        headers: { 'x-hub-signature-256': assinatura },
        rawBody: rawBody ?? undefined,
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('AssinaturaMetaGuard', () => {
  const guard = new AssinaturaMetaGuard();

  afterEach(() => {
    delete process.env.WHATSAPP_APP_SECRET;
  });

  it('aceita uma assinatura válida', () => {
    process.env.WHATSAPP_APP_SECRET = 'segredo-da-app';
    expect(guard.canActivate(contexto(assinar(CORPO, 'segredo-da-app')))).toBe(
      true,
    );
  });

  it('recusa assinatura feita com outro segredo', () => {
    process.env.WHATSAPP_APP_SECRET = 'segredo-da-app';
    expect(() => guard.canActivate(contexto(assinar(CORPO, 'outro')))).toThrow(
      UnauthorizedException,
    );
  });

  it('recusa quando o corpo foi alterado', () => {
    process.env.WHATSAPP_APP_SECRET = 'segredo-da-app';
    const assinatura = assinar(CORPO, 'segredo-da-app');
    expect(() =>
      guard.canActivate(
        contexto(assinatura, Buffer.from('{"object":"outro"}')),
      ),
    ).toThrow(UnauthorizedException);
  });

  it('recusa sem cabeçalho, com formato errado ou sem corpo bruto', () => {
    process.env.WHATSAPP_APP_SECRET = 'segredo-da-app';
    expect(() => guard.canActivate(contexto())).toThrow(UnauthorizedException);
    expect(() => guard.canActivate(contexto('abc'))).toThrow(
      UnauthorizedException,
    );
    expect(() =>
      guard.canActivate(contexto(assinar(CORPO, 'segredo-da-app'), null)),
    ).toThrow(UnauthorizedException);
  });

  it('recusa tudo se WHATSAPP_APP_SECRET não estiver definido', () => {
    expect(() => guard.canActivate(contexto(assinar(CORPO, '')))).toThrow(
      UnauthorizedException,
    );
  });
});
