import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class PaymentIntentAdvanced extends Document {
  @Prop({ required: true, unique: true })
  intentId: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  currency: string;

  @Prop({ required: true })
  merchantId: string;

  @Prop({ required: true })
  clientId: string;

  @Prop({ default: 'pending' })
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'expired';

  @Prop()
  description?: string;

  @Prop({ default: [] })
  allowedNetworks: string[];

  @Prop({ default: null })
  selectedNetwork?: string;

  @Prop()
  transactionHash?: string;

  @Prop()
  metadata?: Record<string, any>;

  @Prop({ type: Date })
  expiresAt: Date;

  @Prop()
  failureReason?: string;

  @Prop({ default: 0 })
  attemptCount: number;

  @Prop({ default: 3 })
  maxAttempts: number;
}

export const PaymentIntentAdvancedSchema = SchemaFactory.createForClass(
  PaymentIntentAdvanced,
);
