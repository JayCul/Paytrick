import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PaymentService } from '../payment.service';

@Injectable()
export class X402PaymentGuard implements CanActivate {
  constructor(private paymentService: PaymentService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new HttpException(
        {
          statusCode: 402,
          message: 'Payment Required',
          x402Challenge: "Bearer realm='x402'",
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    try {
      const sessionId = this.extractSessionId(authHeader);
      const session = await this.paymentService.getPaymentSession(sessionId);

      if (!session) {
        throw new HttpException(
          'Invalid payment session',
          HttpStatus.UNAUTHORIZED,
        );
      }

      if (!session.isPaid) {
        throw new HttpException(
          {
            statusCode: 402,
            message: 'Payment not completed',
            sessionId,
          },
          HttpStatus.PAYMENT_REQUIRED,
        );
      }

      // Check if payment has expired (1 hour)
      const createdAt = new Date((session as any).createdAt as Date | string).getTime();
      const now = Date.now();
      if (now - createdAt > 3600000) {
        throw new HttpException(
          'Payment session expired',
          HttpStatus.UNAUTHORIZED,
        );
      }

      request.paymentSession = session;
      return true;
    } catch (error) {
      throw new HttpException(
        'Payment verification failed',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  private extractSessionId(header: string): string {
    const match = header.match(/sessionId="([^"]+)"/);
    if (!match) throw new Error('Invalid header format');
    return match[1];
  }
}
