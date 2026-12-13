import { ExecutionContext, HttpException, UnauthorizedException } from '@nestjs/common';
import { AdminGuard, JANELA_MS, MAX_FALHAS } from './admin.guard.js';

// Cada teste usa um IP diferente, porque o registo de falhas é partilhado
function contexto(authorization?: string, ip = '10.0.0.1') {
  return {
    switchToHttp: () => ({ getRequest: () => ({ headers: { authorization }, ip }) }),
  } as unknown as ExecutionContext;
}

describe('AdminGuard', () => {
  const guard = new AdminGuard();

  afterEach(() => {
    delete process.env.ADMIN_TOKEN;
    vi.restoreAllMocks();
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
    expect(() => guard.canActivate(contexto('Bearer ', '10.0.0.2'))).toThrow(UnauthorizedException);
  });

  it('bloqueia o IP com 429 depois de demasiadas tentativas erradas, mesmo com o token certo', () => {
    process.env.ADMIN_TOKEN = 'segredo';
    for (let i = 0; i < MAX_FALHAS; i++) {
      expect(() => guard.canActivate(contexto('Bearer errado', '10.0.0.3'))).toThrow(UnauthorizedException);
    }
    try {
      guard.canActivate(contexto('Bearer segredo', '10.0.0.3'));
      expect.unreachable();
    } catch (e) {
      expect((e as HttpException).getStatus()).toBe(429);
    }
    // Os outros IPs não são afetados
    expect(guard.canActivate(contexto('Bearer segredo', '10.0.0.4'))).toBe(true);
  });

  it('desbloqueia o IP quando a janela passa', () => {
    process.env.ADMIN_TOKEN = 'segredo';
    const inicio = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(inicio);
    for (let i = 0; i < MAX_FALHAS; i++) {
      expect(() => guard.canActivate(contexto('Bearer errado', '10.0.0.5'))).toThrow(UnauthorizedException);
    }
    vi.spyOn(Date, 'now').mockReturnValue(inicio + JANELA_MS);
    expect(guard.canActivate(contexto('Bearer segredo', '10.0.0.5'))).toBe(true);
  });

  it('um acesso certo limpa as falhas anteriores', () => {
    process.env.ADMIN_TOKEN = 'segredo';
    for (let i = 0; i < MAX_FALHAS - 1; i++) {
      expect(() => guard.canActivate(contexto('Bearer errado', '10.0.0.6'))).toThrow(UnauthorizedException);
    }
    expect(guard.canActivate(contexto('Bearer segredo', '10.0.0.6'))).toBe(true);
    expect(() => guard.canActivate(contexto('Bearer errado', '10.0.0.6'))).toThrow(UnauthorizedException);
  });
});
