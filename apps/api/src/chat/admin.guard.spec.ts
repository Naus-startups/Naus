import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AdminGuard } from './admin.guard.js';

function contexto(authorization?: string) {
  return {
    switchToHttp: () => ({ getRequest: () => ({ headers: { authorization } }) }),
  } as unknown as ExecutionContext;
}

describe('AdminGuard', () => {
  const guard = new AdminGuard();

  afterEach(() => {
    delete process.env.ADMIN_TOKEN;
  });

  it('deixa passar com o token certo', () => {
    process.env.ADMIN_TOKEN = 'segredo';
    expect(guard.canActivate(contexto('Bearer segredo'))).toBe(true);
  });

  it('bloqueia token errado ou em falta', () => {
    process.env.ADMIN_TOKEN = 'segredo';
    expect(() => guard.canActivate(contexto('Bearer errado'))).toThrow(UnauthorizedException);
    expect(() => guard.canActivate(contexto())).toThrow(UnauthorizedException);
  });

  it('bloqueia tudo se ADMIN_TOKEN não estiver definido', () => {
    expect(() => guard.canActivate(contexto('Bearer '))).toThrow(UnauthorizedException);
  });
});
