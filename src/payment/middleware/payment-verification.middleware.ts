import { Injectable, type NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { BlockchainIntegrationService } from '../../blockchain/blockchain-integration.service';

@Injectable()
export class PaymentVerificationMiddleware implements NestMiddleware {
  constructor(
    private blockchainIntegrationService: BlockchainIntegrationService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const paymentHeader = req.headers['x-payment-proof'];

    if (!paymentHeader) {
      return next();
    }

    try {
      const proof = JSON.parse(paymentHeader as string);

      // Verify transaction on blockchain
      const isValid = await this.blockchainIntegrationService.verifyTransaction(
        proof.transactionHash,
        proof.blockchainNetwork,
        proof.amount,
      );

      if (!isValid) {
        return res
          .status(402)
          .json({ error: 'Payment verification failed on blockchain' });
      }
      // Attach verification result to request
      (req as any).paymentVerified = true;
      (req as any).transactionProof = proof;

      next();
    } catch (error) {
      return res.status(400).json({ error: 'Invalid payment proof format' });
    }
  }
}
