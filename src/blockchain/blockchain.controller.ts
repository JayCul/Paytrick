import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { BlockchainIntegrationService } from './blockchain-integration.service';
import { BlockchainService } from './blockchain.service';

@ApiTags('blockchain')
@Controller('blockchain')
export class BlockchainController {
  constructor(
    private blockchainIntegrationService: BlockchainIntegrationService,
    private blockchainService: BlockchainService,
  ) {}

  @Get('networks')
  getAvailableNetworks() {
    const blockchains = this.blockchainService.getAllBlockchains();
    return blockchains.map(
      (bc: { name: string; chainId: number; enabled: boolean }) => ({
        name: bc.name,
        chainId: bc.chainId,
        enabled: bc.enabled,
      }),
    );
  }

  @Post('verify-transaction')
  @ApiBody({
    schema: {
      example: {
        transactionHash: '0xtx123...',
        blockchainNetwork: 'ethereum-mainnet',
        expectedAmount: '1000',
      },
    },
  })
  async verifyTransaction(
    @Body()
    body: {
      transactionHash: string;
      blockchainNetwork: string;
      expectedAmount?: string;
    },
  ) {
    const isValid = await this.blockchainIntegrationService.verifyTransaction(
      body.transactionHash,
      body.blockchainNetwork,
      body.expectedAmount,
    );

    return { transactionHash: body.transactionHash, isValid };
  }

  @Get('transaction/:transactionHash/:network')
  async getTransactionStatus(
    @Param('transactionHash') transactionHash: string,
    @Param('network') network: string,
  ): Promise<any> {
    return this.blockchainIntegrationService.getTransactionStatus(
      transactionHash,
      network,
    );
  }

  @Get('gas-price/:network')
  async getGasPrice(@Param('network') network: string) {
    const gasPrice = await this.blockchainService.getGasPrice(network);
    return { network, gasPrice: `${gasPrice} Gwei` };
  }

  @Post('estimate-gas')
  @ApiBody({
    schema: {
      example: {
        network: 'ethereum-mainnet',
        toAddress: '0xabc...',
        amount: '0.01',
      },
    },
  })
  async estimateGas(
    @Body() body: { network: string; toAddress: string; amount: string },
  ) {
    const estimatedCost = await this.blockchainIntegrationService.estimateGas(
      body.network,
      body.toAddress,
      body.amount,
    );

    return { estimatedGasCost: estimatedCost };
  }

  @Get('balance/:address/:network')
  async getBalance(
    @Param('address') address: string,
    @Param('network') network: string,
  ) {
    const balance = await this.blockchainService.getBalance(network, address);
    return { address, network, balance };
  }
}
