import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PaymentSessionDocument = HydratedDocument<PaymentSession>;

@Schema({ timestamps: true })
export class PaymentSession {
  @Prop({ required: true, unique: true })
  sessionId: string;

  @Prop({ required: true })
  paymentIntentId: string;

  @Prop({ required: true })
  clientAddress: string;

  @Prop({ default: 'active' })
  status: string;

  @Prop()
  amount?: string;

  @Prop()
  challenge?: string;

  @Prop()
  signature?: string;

  @Prop({ default: true })
  isPaid: boolean;

  @Prop()
  paymentTimestamp?: Date;
}

export const PaymentSessionSchema =
  SchemaFactory.createForClass(PaymentSession);
