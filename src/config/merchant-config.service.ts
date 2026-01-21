import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import * as crypto from 'crypto';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class MerchantConfigService {
  constructor(
    @InjectModel('MerchantConfig') private merchantConfigModel: Model<any>,
  ) {}

  async createMerchant(
    merchantId: string,
    walletAddress: string,
    supportedNetworks: string[] = [
      'ethereum-mainnet',
      'ethereum-sepolia',
      'polygon-mainnet',
    ],
  ) {
    const apiKey = crypto.randomBytes(32).toString('hex');

    const config = new this.merchantConfigModel({
      merchantId,
      apiKey,
      walletAddress,
      supportedNetworks,
      currency: 'USD',
    });

    return await config.save();
  }

  async getMerchant() {
    return this.merchantConfigModel.find();
  }

  async getMerchantConfig(merchantId: string) {
    return this.merchantConfigModel.findOne({ merchantId });
  }

  async updateMerchantConfig(merchantId: string, updates: any) {
    return this.merchantConfigModel.findOneAndUpdate({ merchantId }, updates, {
      new: true,
    });
  }

  async validateApiKey(apiKey: string) {
    return this.merchantConfigModel.findOne({ apiKey, isActive: true });
  }

  async calculatePaymentFee(
    amount: number,
    merchantId: string,
  ): Promise<number> {
    const config = await this.getMerchantConfig(merchantId);
    if (!config) throw new Error('Merchant not found');

    return amount * (config.paymentFeePercentage / 100);
  }

  async validatePaymentAmount(
    amount: number,
    merchantId: string,
  ): Promise<boolean> {
    const config = await this.getMerchantConfig(merchantId);
    if (!config) return false;

    return (
      amount >= config.minPaymentAmount && amount <= config.maxPaymentAmount
    );
  }

  async deactivateMerchant(merchantId: string) {
    return this.merchantConfigModel.findOneAndUpdate(
      { merchantId },
      { isActive: false },
      { new: true },
    );
  }

  async regenerateApiKey(merchantId: string) {
    const newApiKey = crypto.randomBytes(32).toString('hex');
    return this.merchantConfigModel.findOneAndUpdate(
      { merchantId },
      { apiKey: newApiKey },
      { new: true },
    );
  }
}
