import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { X402Service } from './x402.service';
import { PaymentIntentManagerService } from './payment-intent-manager.service';
import {
  PaymentIntent,
  PaymentIntentSchema,
} from './schemas/payment-intent.schema';
import {
  PaymentSession,
  PaymentSessionSchema,
} from './schemas/payment-session.schema';
import { BlockchainModule } from '../blockchain/blockchain.module';
import { ConfigModule } from '../config/config.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PaymentIntent.name, schema: PaymentIntentSchema },
      { name: PaymentSession.name, schema: PaymentSessionSchema },
    ]),
    BlockchainModule,
    ConfigModule,
  ],
  controllers: [PaymentController],
  providers: [PaymentService, X402Service, PaymentIntentManagerService],
  exports: [PaymentService, X402Service, PaymentIntentManagerService],
})
export class PaymentModule {}
