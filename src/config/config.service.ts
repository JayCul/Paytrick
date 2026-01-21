import { Injectable } from '@nestjs/common';

export interface BlockchainConfig {
  name: string;
  rpcUrl: string;
  chainId: number;
  enabled: boolean;
}

@Injectable()
export class ConfigService {
  private blockchains: Map<string, BlockchainConfig> = new Map();

  constructor() {
    this.initializeBlockchains();
  }

  private initializeBlockchains() {
    // Ethereum Mainnet
    if (process.env.ETHEREUM_MAINNET_RPC) {
      this.blockchains.set('ethereum-mainnet', {
        name: 'Ethereum Mainnet',
        rpcUrl: process.env.ETHEREUM_MAINNET_RPC,
        chainId: 1,
        enabled: true,
      });
    }

    // Ethereum Sepolia Testnet
    if (process.env.ETHEREUM_SEPOLIA_RPC) {
      this.blockchains.set('ethereum-sepolia', {
        name: 'Ethereum Sepolia',
        rpcUrl: process.env.ETHEREUM_SEPOLIA_RPC,
        chainId: 11155111,
        enabled: true,
      });
    }

    // Polygon Mainnet
    if (process.env.POLYGON_MAINNET_RPC) {
      this.blockchains.set('polygon-mainnet', {
        name: 'Polygon Mainnet',
        rpcUrl: process.env.POLYGON_MAINNET_RPC,
        chainId: 137,
        enabled: true,
      });
    }
  }

  getBlockchain(key: string): BlockchainConfig | undefined {
    return this.blockchains.get(key);
  }

  getAllBlockchains(): BlockchainConfig[] {
    return Array.from(this.blockchains.values());
  }

  getEnabledBlockchains(): BlockchainConfig[] {
    return this.getAllBlockchains().filter((bc) => bc.enabled);
  }
}
