import { timingSafeEqual } from 'node:crypto';
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';

// Protege o painel de conversas com o token definido em ADMIN_TOKEN.
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const esperado = process.env.ADMIN_TOKEN;
    const cabecalho = context.switchToHttp().getRequest<Request>().headers.authorization ?? '';
    const recebido = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : '';

    if (!esperado || !recebido) throw new UnauthorizedException();
    const a = Buffer.from(recebido);
    const b = Buffer.from(esperado);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new UnauthorizedException();
    return true;
  }
}
