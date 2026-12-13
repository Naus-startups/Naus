import { timingSafeEqual } from 'node:crypto';
import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

// Contra tentativas de adivinhar o token: depois de MAX_FALHAS erradas do mesmo IP,
// esse IP fica bloqueado (429) até passar JANELA_MS desde a primeira falha.
export const MAX_FALHAS = 5;
export const JANELA_MS = 15 * 60_000;

// Partilhado por todas as rotas que usam o guard (conversas e WhatsApp). Fica em memória:
// recomeça quando a API reinicia.
const falhas = new Map<string, { total: number; desde: number }>();

function limparExpiradas(agora: number) {
  for (const [ip, f] of falhas) if (agora - f.desde >= JANELA_MS) falhas.delete(ip);
}

// Protege o painel de conversas com o token definido em ADMIN_TOKEN.
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const pedido = context.switchToHttp().getRequest<Request>();
    const ip = pedido.ip ?? pedido.socket?.remoteAddress ?? 'desconhecido';
    const agora = Date.now();
    if (falhas.size > 1000) limparExpiradas(agora);

    let registo = falhas.get(ip);
    if (registo && agora - registo.desde >= JANELA_MS) {
      falhas.delete(ip);
      registo = undefined;
    }
    if (registo && registo.total >= MAX_FALHAS) {
      throw new HttpException('Demasiadas tentativas. Tente mais tarde.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const esperado = process.env.ADMIN_TOKEN;
    const cabecalho = pedido.headers.authorization ?? '';
    const recebido = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : '';
    const a = Buffer.from(recebido);
    const b = Buffer.from(esperado ?? '');

    if (!esperado || !recebido || a.length !== b.length || !timingSafeEqual(a, b)) {
      if (registo) registo.total++;
      else falhas.set(ip, { total: 1, desde: agora });
      throw new UnauthorizedException();
    }
    falhas.delete(ip);
    return true;
  }
}
