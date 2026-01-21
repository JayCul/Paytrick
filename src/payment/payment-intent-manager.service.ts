/**
 * Payment Intent Manager Service
 *
 * Manages payment intents throughout their lifecycle.
 * Handles creation, retrieval, status updates, and validation of payment intents.
 * Integrates with merchant configuration for amount validation and settings.
 *
 * Methods:
 * - createPaymentIntent: Creates new payment intent with merchant validation
 * - getPaymentIntent: Retrieves a specific payment intent by intentId
 * - getPaymentIntentsByMerchant: Lists all payment intents for a merchant
 * - updatePaymentIntentStatus: Updates payment intent status and transaction hash
 * - markIntentFailed: Marks an intent as failed with reason
 * - getPaymentStats: Retrieves payment statistics for a merchant
 *
 * Dependencies: PaymentIntent Model, MerchantConfigService
 * Author: Justin Nnaka
 * Date: January 2026
 */

import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { MerchantConfigService } from '../config/merchant-config.service';
import * as crypto from 'crypto';

@Injectable()
export class PaymentIntentManagerService {
  constructor(
    @InjectModel('PaymentIntent')
    private paymentIntentModel: Model<any>,
    private merchantConfigService: MerchantConfigService,
  ) {}

  async getAllPaymentIntents() {
    return this.paymentIntentModel.find().sort({ createdAt: -1 });
  }

  async createPaymentIntent(
    merchantId: string,
    clientId: string,
    amount: number,
    description?: string,
    metadata?: Record<string, any>,
  ): Promise<any> {
    // Validate merchant exists and payment amount is valid
    const merchant =
      await this.merchantConfigService.getMerchantConfig(merchantId);
    if (!merchant) throw new Error('Merchant not found');

    const isValidAmount =
      await this.merchantConfigService.validatePaymentAmount(
        amount,
        merchantId,
      );
    if (!isValidAmount) {
      throw new Error(
        `Payment amount must be between ${merchant.minPaymentAmount} and ${merchant.maxPaymentAmount}`,
      );
    }

    const intentId = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date(
      Date.now() + merchant.paymentExpirySeconds * 1000,
    );

    const intent = new this.paymentIntentModel({
      intentId,
      amount,
      currency: merchant.currency,
      merchantId,
      clientId,
      description,
      metadata,
      allowedNetworks: merchant.supportedNetworks,
      expiresAt,
      status: 'pending',
    });

    return intent.save();
  }

  async getPaymentIntent(intentId: string) {
    return this.paymentIntentModel.findOne({ intentId });
  }

  async updatePaymentIntentStatus(
    intentId: string,
    status: string,
    transactionHash?: string,
  ) {
    const updates: any = { status };
    if (transactionHash) updates.transactionHash = transactionHash;

    return this.paymentIntentModel.findOneAndUpdate({ intentId }, updates, {
      new: true,
    });
  }

  async markIntentFailed(intentId: string, reason: string) {
    const intent = await this.paymentIntentModel.findOne({ intentId });
    if (!intent) throw new Error('Intent not found');

    if (intent.attemptCount >= intent.maxAttempts) {
      return this.paymentIntentModel.findOneAndUpdate(
        { intentId },
        {
          status: 'failed',
          failureReason: `Max attempts reached: ${reason}`,
          attemptCount: intent.attemptCount + 1,
        },
        { new: true },
      );
    }

    return this.paymentIntentModel.findOneAndUpdate(
      { intentId },
      {
        attemptCount: intent.attemptCount + 1,
        failureReason: reason,
      },
      { new: true },
    );
  }

  async getPaymentIntentsByMerchant(merchantId: string, limit = 50) {
    return this.paymentIntentModel
      .find({ merchantId })
      .limit(limit)
      .sort({ createdAt: -1 });
  }

  // async cleanupExpiredIntents() {
  //   const now = new Date();
  //   return this.paymentIntentModel.deleteMany({
  //     expiresAt: { $lt: now },
  //     status: 'pending',
  //   });
  // }

  async getPaymentStats(merchantId: string) {
    const intents = await this.paymentIntentModel.find({ merchantId });

    const stats = {
      totalIntents: intents.length,
      completed: intents.filter((i) => i.status === 'completed').length,
      pending: intents.filter((i) => i.status === 'pending').length,
      failed: intents.filter((i) => i.status === 'failed').length,
      totalAmount: intents
        .filter((i) => i.status === 'completed')
        .reduce((sum, i) => sum + i.amount, 0),
    };

    return stats;
  }
}
