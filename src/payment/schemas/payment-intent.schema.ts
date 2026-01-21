import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type PaymentIntentDocument = HydratedDocument<PaymentIntent>;

@Schema({ timestamps: true })
export class PaymentIntent {
  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  currency: string;

  @Prop({ required: true })
  clientId: string;

  @Prop({ required: true })
  merchantId: string;

  @Prop({ default: 'pending' })
  status: string;

  @Prop()
  paymentMethod?: string;

  @Prop()
  blockchainNetwork?: string;

  @Prop()
  transactionHash?: string;

  @Prop({ type: Object })
  metadata?: Record<string, any>;

  @Prop({ default: Date.now, index: { expires: 3600 } })
  expiresAt: Date;
}
export const PaymentIntentSchema = SchemaFactory.createForClass(PaymentIntent);
