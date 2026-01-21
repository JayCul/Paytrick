import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type BlockchainTransactionDocument =
  HydratedDocument<BlockchainTransaction>;

@Schema({ timestamps: true })
export class BlockchainTransaction {
  @Prop({ required: true })
  transactionHash: string;

  @Prop({ required: true })
  paymentIntentId: string;

  @Prop({ required: true })
  blockchainNetwork: string;

  @Prop({ required: true })
  fromAddress: string;

  @Prop({ required: true })
  toAddress: string;

  @Prop({ required: true })
  amount: string;

  @Prop()
  gasUsed?: string;

  @Prop()
  gasPrice?: string;

  @Prop({ default: 'pending' })
  status: string;

  @Prop()
  blockNumber?: number;

  @Prop()
  confirmations?: number;

  @Prop({ type: Object })
  data?: Record<string, any>;
}

export const BlockchainTransactionSchema = SchemaFactory.createForClass(
  BlockchainTransaction,
);
