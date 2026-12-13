import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  RawBodyRequest,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

// Confirma que o pedido vem da Meta: X-Hub-Signature-256 é o HMAC-SHA256 do corpo
// bruto com o App Secret (WHATSAPP_APP_SECRET). Exige `rawBody: true` em main.ts.
@Injectable()
export class AssinaturaMetaGuard implements CanActivate {
  private readonly logger = new Logger(AssinaturaMetaGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const segredo = process.env.WHATSAPP_APP_SECRET;
    const pedido = context.switchToHttp().getRequest<RawBodyRequest<Request>>();
    const cabecalho = pedido.headers['x-hub-signature-256'];
    const recebida =
      typeof cabecalho === 'string' && cabecalho.startsWith('sha256=')
        ? cabecalho.slice(7)
        : '';

    if (!segredo) {
      this.logger.error(
        'Falta WHATSAPP_APP_SECRET no .env; evento do WhatsApp recusado.',
      );
      throw new UnauthorizedException();
    }
    if (!recebida || !pedido.rawBody) throw new UnauthorizedException();

    const esperada = createHmac('sha256', segredo)
      .update(pedido.rawBody)
      .digest('hex');
    const a = Buffer.from(recebida);
    const b = Buffer.from(esperada);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      this.logger.warn('Evento do WhatsApp com assinatura inválida recusado.');
      throw new UnauthorizedException();
    }
    return true;
  }
}
