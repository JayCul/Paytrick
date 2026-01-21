import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '../config/config.module';
import { BlockchainService } from './blockchain.service';
import { BlockchainIntegrationService } from './blockchain-integration.service';
import { BlockchainController } from './blockchain.controller';
import {
  BlockchainTransaction,
  BlockchainTransactionSchema,
} from './schemas/transaction.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BlockchainTransaction.name, schema: BlockchainTransactionSchema },
    ]),
    ConfigModule,
  ],
  controllers: [BlockchainController],
  providers: [BlockchainService, BlockchainIntegrationService],
  exports: [BlockchainService, BlockchainIntegrationService],
})
export class BlockchainModule {}
