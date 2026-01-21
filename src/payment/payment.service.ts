/**
 * Payment Service
 *
 * Handles core payment operations including intents, sessions, and completion tracking.
 * Manages payment sessions and transaction lifecycle management.
 *
 * Methods:
 * - createPaymentIntent: Creates a new payment intent with merchant details
 * - createPaymentSession: Creates a payment session with challenge
 * - getPaymentIntent: Retrieves payment intent by ID
 * - getPaymentSession: Retrieves payment session by session ID
 * - updatePaymentSession: Updates payment session details
 * - markPaymentComplete: Marks a payment session as completed
 * - getPaymentHistory: Retrieves payment history for a client
 *
 * Dependencies: PaymentIntent Model, PaymentSession Model
 * Author: Justin Nnaka
 * Date: January 2026
 */

import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import * as crypto from 'crypto';
import {
  PaymentIntent,
  PaymentIntentDocument,
} from './schemas/payment-intent.schema';
import {
  PaymentSession,
  PaymentSessionDocument,
} from './schemas/payment-session.schema';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(PaymentIntent.name)
    private readonly paymentIntentModel: Model<PaymentIntentDocument>,
    @InjectModel(PaymentSession.name)
    private readonly paymentSessionModel: Model<PaymentSessionDocument>,
  ) {}

  async createPaymentIntent(merchantId: string, dto: CreatePaymentIntentDto) {
    const paymentIntent = new this.paymentIntentModel({
      ...dto,
      merchantId,
      status: 'pending',
      expiresAt: new Date(Date.now() + 3600000),
    });
    return paymentIntent.save();
  }

  async createPaymentSession(paymentIntentId: string, clientAddress: string) {
    const sessionId = crypto.randomBytes(32).toString('hex');
    const challenge = crypto.randomBytes(32).toString('hex');

    const session = new this.paymentSessionModel({
      sessionId,
      paymentIntentId,
      clientAddress,
      challenge,
      status: 'active',
    });
    return session.save();
  }

  async getPaymentIntent(id: string) {
    return this.paymentIntentModel.findById(id);
  }

  async getPaymentSession(sessionId: string) {
    return this.paymentSessionModel.findOne({ sessionId });
  }

  async updatePaymentSession(sessionId: string, updates: any) {
    return this.paymentSessionModel.findOneAndUpdate({ sessionId }, updates, {
      new: true,
    });
  }

  async getAllPaymentSessions() {
    return this.paymentSessionModel.find().sort({ createdAt: -1 });
  }

  async markPaymentComplete(sessionId: string, transactionHash: string) {
    return this.paymentSessionModel.findOneAndUpdate(
      { sessionId },
      {
        status: 'completed',
        isPaid: true,
        paymentTimestamp: new Date(),
        transactionHash,
      },
      { new: true },
    );
  }

  async getPaymentHistory(clientId: string) {
    return this.paymentIntentModel.find({
      clientId,
      status: { $in: ['completed', 'failed'] },
    });
  }
}
