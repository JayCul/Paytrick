import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { X402Service } from './x402.service';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentIntentManagerService } from './payment-intent-manager.service';
import { BlockchainIntegrationService } from '../blockchain/blockchain-integration.service';

type PaymentIntent = {
  intentId: string;
  amount: number;
  currency: string;
  allowedNetworks?: string[];
  expiresAt?: string | Date;
  status?: string;
  selectedNetwork?: string;
  transactionHash?: string;
  failureReason?: string;
  createdAt?: string | Date;
};

@ApiTags('payments')
@Controller('payments')
export class PaymentController {
  constructor(
    private paymentService: PaymentService,
    private x402Service: X402Service,
    private paymentIntentManager: PaymentIntentManagerService,
    private blockchainIntegration: BlockchainIntegrationService,
  ) {}

  @Get('intents')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  async getAllPaymentIntents() {
    return this.paymentIntentManager.getAllPaymentIntents();
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  async getAllPaymentSessions() {
    return this.paymentService.getAllPaymentSessions();
  }

  @Post('intents')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiBody({
    schema: {
      example: {
        merchantId: 'merchant_123',
        clientId: 'client_123',
        amount: 1000,
        description: 'Order payment',
        metadata: { orderId: 'order_987' },
      },
    },
  })
  async createPaymentIntent(
    @Body()
    body: {
      merchantId: string;
      clientId: string;
      amount: number;
      description?: string;
      metadata?: Record<string, any>;
    },
  ) {
    try {
      const result = await this.paymentIntentManager.createPaymentIntent(
        body.merchantId,
        body.clientId,
        body.amount,
        body.description,
        body.metadata,
      );

      if (!result || typeof result !== 'object') {
        throw new HttpException(
          'Invalid payment intent returned',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      const intent = result as PaymentIntent;

      return {
        success: true,
        intentId: intent.intentId,
        amount: intent.amount,
        currency: intent.currency,
        allowedNetworks: intent.allowedNetworks,
        expiresAt: intent.expiresAt,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('intents/:id')
  async getPaymentIntent(@Param('id') id: string) {
    const intent = await this.paymentIntentManager.getPaymentIntent(id);

    if (!intent) {
      throw new HttpException('Payment intent not found', HttpStatus.NOT_FOUND);
    }

    return {
      intentId: intent.intentId,
      amount: intent.amount,
      currency: intent.currency,
      status: intent.status,
      allowedNetworks: intent.allowedNetworks,
      selectedNetwork: intent.selectedNetwork,
      transactionHash: intent.transactionHash,
      expiresAt: intent.expiresAt,
    };
  }

  @Post('sessions/init')
  @ApiBody({
    schema: {
      example: {
        intentId: 'intent_123',
        clientAddress: '0xabc...',
        selectedNetwork: 'ethereum-mainnet',
      },
    },
  })
  async initializePaymentSession(
    @Body()
    body: {
      intentId: string;
      clientAddress: string;
      selectedNetwork: string;
    },
  ) {
    try {
      const intent = await this.paymentIntentManager.getPaymentIntent(
        body.intentId,
      );

      if (!intent) {
        throw new HttpException(
          'Payment intent not found',
          HttpStatus.NOT_FOUND,
        );
      }

      if (!intent.allowedNetworks.includes(body.selectedNetwork)) {
        throw new HttpException(
          'Network not allowed for this payment',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Create payment session
      const session = await this.paymentService.createPaymentSession(
        body.intentId,
        body.clientAddress,
      );

      // Generate challenge
      const challenge = this.x402Service.generateChallenge();

      // Update intent with selected network
      await this.paymentIntentManager.getPaymentIntent(body.intentId);

      return {
        sessionId: session.sessionId,
        challenge: challenge.challenge,
        nonce: challenge.nonce,
        message: this.x402Service.generateProofMessage(
          challenge,
          intent.amount.toString(),
        ),
        x402Header: await this.x402Service.generatePaymentHeader(
          intent.amount.toString(),
          intent.currency,
          challenge.challenge,
        ),
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('verify')
  @ApiBody({
    schema: {
      example: {
        sessionId: 'sess_123',
        intentId: 'intent_123',
        transactionHash: '0xtx...',
        blockchainNetwork: 'ethereum-mainnet',
      },
    },
  })
  async verifyPayment(
    @Body()
    body: {
      sessionId: string;
      intentId: string;
      transactionHash: string;
      blockchainNetwork: string;
    },
  ) {
    try {
      const session = await this.paymentService.getPaymentSession(
        body.sessionId,
      );

      if (!session) {
        throw new HttpException(
          'Payment session not found',
          HttpStatus.NOT_FOUND,
        );
      }

      // Verify blockchain transaction
      const txStatus = await this.blockchainIntegration.verifyTransaction(
        body.transactionHash,
        body.blockchainNetwork,
      );

      if (!txStatus) {
        await this.paymentIntentManager.markIntentFailed(
          body.intentId,
          'Transaction verification failed',
        );
        throw new HttpException(
          'Transaction verification failed',
          HttpStatus.PAYMENT_REQUIRED,
        );
      }

      // Mark payment as complete
      await this.paymentService.markPaymentComplete(
        body.sessionId,
        body.transactionHash,
      );
      await this.paymentIntentManager.updatePaymentIntentStatus(
        body.intentId,
        'completed',
        body.transactionHash,
      );

      // Start tracking confirmations in background (fire and forget)
      try {
        this.blockchainIntegration
          .trackTransaction(
            body.transactionHash,
            body.blockchainNetwork,
            body.intentId,
          )
          .catch((err) => {
            console.error('Error tracking transaction:', err);
          });
      } catch (error) {
        console.error('Error starting transaction tracking:', error);
        // Don't throw - payment was successful, tracking is optional
      }

      return {
        success: true,
        sessionId: body.sessionId,
        intentId: body.intentId,
        transactionHash: body.transactionHash,
        status: 'completed',
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('intents/:intentId/status')
  async getPaymentStatus(@Param('intentId') intentId: string) {
    const intent = await this.paymentIntentManager.getPaymentIntent(intentId);

    if (!intent) {
      throw new HttpException('Payment intent not found', HttpStatus.NOT_FOUND);
    }

    return {
      intentId: intent.intentId,
      status: intent.status,
      amount: intent.amount,
      currency: intent.currency,
      transactionHash: intent.transactionHash,
      failureReason: intent.failureReason,
    };
  }

  @Get('history/:merchantId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  async getMerchantPaymentHistory(@Param('merchantId') merchantId: string) {
    const intents =
      await this.paymentIntentManager.getPaymentIntentsByMerchant(merchantId);

    return {
      merchantId,
      payments: intents.map((i) => ({
        intentId: i.intentId,
        amount: i.amount,
        status: i.status,
        createdAt: i.createdAt,
      })),
    };
  }

  @Get('stats/:merchantId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  async getMerchantStats(@Param('merchantId') merchantId: string) {
    return this.paymentIntentManager.getPaymentStats(merchantId);
  }

  @Post('refund')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiBody({
    schema: { example: { intentId: 'intent_123', reason: 'customer_request' } },
  })
  async refundPayment(@Body() body: { intentId: string; reason: string }) {
    try {
      const intent = await this.paymentIntentManager.getPaymentIntent(
        body.intentId,
      );

      if (!intent) {
        throw new HttpException(
          'Payment intent not found',
          HttpStatus.NOT_FOUND,
        );
      }

      if (intent.status !== 'completed') {
        throw new HttpException(
          'Cannot refund a non-completed payment',
          HttpStatus.BAD_REQUEST,
        );
      }

      await this.paymentIntentManager.updatePaymentIntentStatus(
        body.intentId,
        'refunded',
      );

      return {
        success: true,
        intentId: body.intentId,
        status: 'refunded',
        reason: body.reason,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
