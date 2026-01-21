/**
 * Blockchain Integration Service
 *
 * Integrates blockchain operations with payment intents and transactions.
 * Handles creating, verifying, and tracking blockchain transactions using ethers.js.
 *
 * Methods:
 * - createTransaction: Creates a new blockchain transaction record in database
 * - verifyTransaction: Verifies a transaction exists and has correct status on blockchain
 * - trackTransaction: Monitors a transaction for block confirmations (6+ required)
 * - estimateGas: Estimates gas costs for a transaction on given network
 * - getTransactionStatus: Retrieves transaction status from database
 * - getAllTransactionsForIntent: Lists all transactions associated with a payment intent
 *
 * Dependencies: BlockchainService, BlockchainTransaction Model
 * Author: Justin Nnaka
 * Date: January 2026
 */

import { Injectable } from '@nestjs/common';
import {
  ethers,
  type Provider,
  type TransactionReceipt,
  type TransactionResponse,
} from 'ethers';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { BlockchainService } from './blockchain.service';

@Injectable()
export class BlockchainIntegrationService {
  constructor(
    private blockchainService: BlockchainService,
    @InjectModel('BlockchainTransaction') private transactionModel: Model<any>,
  ) {}

  async createTransaction(
    paymentIntentId: string,
    blockchainNetwork: string,
    fromAddress: string,
    toAddress: string,
    amount: string,
  ) {
    const provider = (await this.blockchainService.getProvider(
      blockchainNetwork,
    )) as Provider;

    const txData = {
      to: toAddress,
      value: ethers.parseEther(amount),
    };

    const transaction = new this.transactionModel({
      paymentIntentId,
      blockchainNetwork,
      fromAddress,
      toAddress,
      amount,
      status: 'pending',
      data: txData,
    });

    return transaction.save();
  }

  async verifyTransaction(
    transactionHash: string,
    blockchainNetwork: string,
    expectedAmount?: string,
  ): Promise<boolean> {
    const provider = this.blockchainService.getProvider(
      blockchainNetwork,
    ) as Provider;

    const receipt = (await provider.getTransactionReceipt(
      transactionHash,
    )) as TransactionReceipt | null;
    if (!receipt) return false;

    if (expectedAmount) {
      const tx = (await provider.getTransaction(
        transactionHash,
      )) as TransactionResponse | null;
      if (!tx) return false;
      const txAmount = ethers.formatEther(tx.value);
      if (txAmount !== expectedAmount) return false;
    }

    return receipt.status === 1;
  }

  async trackTransaction(
    transactionHash: string,
    blockchainNetwork: string,
    paymentIntentId?: string,
  ) {
    const provider = this.blockchainService.getProvider(blockchainNetwork);

    const interval = setInterval(async () => {
      try {
        const receipt = await provider.getTransactionReceipt(transactionHash);

        if (receipt) {
          // Get current block number to calculate confirmations
          const currentBlockNumber = await provider.getBlockNumber();
          const confirmations = currentBlockNumber - receipt.blockNumber + 1;

          await this.transactionModel.findOneAndUpdate(
            { transactionHash },
            {
              status: receipt.status === 1 ? 'confirmed' : 'failed',
              blockNumber: receipt.blockNumber,
              confirmations,
              gasUsed: receipt.gasUsed?.toString(),
              gasPrice: (receipt.gasPrice as any)?.toString(),
            },
          );

          if (confirmations >= 6) {
            clearInterval(interval);
          }
        }
      } catch (error) {
        console.error('Error tracking transaction:', error);
      }
    }, 5000);
  }

  async estimateGas(
    blockchainNetwork: string,
    to: string,
    value: string,
  ): Promise<string> {
    const provider = this.blockchainService.getProvider(
      blockchainNetwork,
    ) as Provider;
    const tx = {
      to,
      value: ethers.parseEther(value),
    };

    const gasEstimate = (await provider.estimateGas(tx)) as bigint;
    const feeData = (await provider.getFeeData()) as any;
    const gasPrice = feeData.gasPrice ?? 0n;
    const cost = gasEstimate * gasPrice;

    return ethers.formatEther(cost);
  }

  async getTransactionStatus(
    transactionHash: string,
    blockchainNetwork: string,
  ) {
    return this.transactionModel.findOne({
      transactionHash,
      blockchainNetwork,
    });
  }

  async getAllTransactionsForIntent(paymentIntentId: string) {
    return this.transactionModel.find({ paymentIntentId });
  }
}
