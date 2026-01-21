import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MerchantConfigDocument = HydratedDocument<MerchantConfig>;

@Schema({ timestamps: true })
export class MerchantConfig {
  @Prop({ required: true, unique: true })
  merchantId: string;

  @Prop({ required: true })
  apiKey: string;

  @Prop({ required: true })
  walletAddress: string;

  @Prop({ default: [] })
  supportedNetworks: string[];

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ default: 0.02 })
  paymentFeePercentage: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  webhookUrl?: string;

  @Prop({ type: Object })
  metadata: Record<string, any>;

  @Prop({ default: 3600 })
  paymentExpirySeconds: number;

  @Prop({ default: 0 })
  minPaymentAmount: number;

  @Prop({ default: 1000000 })
  maxPaymentAmount: number;
}

export const MerchantConfigSchema =
  SchemaFactory.createForClass(MerchantConfig);
