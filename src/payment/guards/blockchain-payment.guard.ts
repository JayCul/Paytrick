import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { BlockchainIntegrationService } from '../../blockchain/blockchain-integration.service';

@Injectable()
export class BlockchainPaymentGuard implements CanActivate {
  constructor(private blockchainService: BlockchainIntegrationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const paymentHeader = request.headers['x-payment-proof'];

    if (!paymentHeader) {
      throw new HttpException(
        'Payment proof required',
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    try {
      const proof = JSON.parse(paymentHeader as string);

      const isValid = await this.blockchainService.verifyTransaction(
        proof.transactionHash,
        proof.blockchainNetwork,
        proof.amount,
      );

      if (!isValid) {
        throw new HttpException(
          'Invalid blockchain transaction',
          HttpStatus.PAYMENT_REQUIRED,
        );
      }

      request.paymentProof = proof;
      request.paymentVerified = true;
      return true;
    } catch (error) {
      throw new HttpException(
        'Payment verification failed',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
