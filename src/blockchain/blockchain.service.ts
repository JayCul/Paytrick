import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
// import { ethers } from 'ethers';
import { JsonRpcProvider, Provider, formatEther, formatUnits } from 'ethers';

export interface EnabledBlockchain {
  name: string;
}

@Injectable()
export class BlockchainService {
  private providers: Map<string, JsonRpcProvider> = new Map();

  constructor(private configService: ConfigService) {
    this.initializeProviders();
  }

  private initializeProviders() {
    const blockchains = this.configService.getEnabledBlockchains();
    blockchains.forEach(
      (bc: { name: string; rpcUrl: string; enabled: boolean }) => {
        const provider = new JsonRpcProvider(bc.rpcUrl);
        this.providers.set(bc.name, provider);
      },
    );
  }

  getAllBlockchains(): EnabledBlockchain[] {
    return Array.from(this.providers.keys()).map((name) => ({ name }));
  }

  getProvider(blockchainName: string): Provider {
    const provider = this.providers.get(blockchainName);
    if (!provider)
      throw new Error(`Provider not found for blockchain: ${blockchainName}`);
    return provider;
  }

  async verifyTransaction(
    blockchainName: string,
    txHash: string,
  ): Promise<any> {
    const provider = this.getProvider(blockchainName);
    const receipt = await provider.getTransactionReceipt(txHash);
    return receipt;
  }

  async getBalance(blockchainName: string, address: string): Promise<string> {
    const provider = this.getProvider(blockchainName);
    const balance = await provider.getBalance(address);
    return formatEther(balance);
  }

  async getGasPrice(blockchainName: string): Promise<string> {
    const provider = this.getProvider(blockchainName);
    const feeData = await provider.getFeeData();
    return formatUnits(feeData.gasPrice || 0, 'gwei');
  }
}
