import { Injectable, type NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { X402Service } from '../x402.service';
import { PaymentService } from '../payment.service';

@Injectable()
export class X402Middleware implements NestMiddleware {
  constructor(
    private x402Service: X402Service,
    private paymentService: PaymentService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(402).json({
        error: 'Payment Required',
        x402Challenge: "Bearer realm='x402'",
      });
    }

    try {
      const result = this.parseX402Header(authHeader);

      if (!result) {
        return res.status(401).json({ error: 'Invalid x402 header format' });
      }

      // Verify payment session or token
      const session = await this.paymentService.getPaymentSession(
        result.sessionId,
      );

      if (!session || session.isPaid === false) {
        return res.status(402).json({
          error: 'Payment Required',
          sessionId: result.sessionId,
        });
      }
      // Attach payment info to request
      (req as any).paymentSession = session;
      (req as any).x402Proof = result;

      next();
    } catch (error) {
      return res.status(401).json({ error: 'Payment verification failed' });
    }
  }

  private parseX402Header(
    header: string,
  ): { sessionId: string; signature: string } | null {
    const match = header.match(
      /Bearer\s+sessionId="([^"]+)"\s+signature="([^"]+)"/,
    );
    if (!match) return null;

    return {
      sessionId: match[1],
      signature: match[2],
    };
  }
}
