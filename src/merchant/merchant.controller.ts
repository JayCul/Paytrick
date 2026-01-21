import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  UseGuards,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { MerchantConfigService } from '../config/merchant-config.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('merchants')
@ApiBearerAuth('JWT')
@Controller('api/v1/merchants')
export class MerchantController {
  constructor(private merchantConfigService: MerchantConfigService) {}

  @Post('register')
  @UseGuards(JwtAuthGuard)
  @ApiBody({
    schema: {
      example: {
        merchantId: 'merchant_123',
        walletAddress: '0xabc...',
        supportedNetworks: ['ethereum-mainnet'],
      },
    },
  })
  async registerMerchant(
    @Body()
    body: {
      merchantId: string;
      walletAddress: string;
      supportedNetworks?: string[];
    },
  ) {
    console.log('Registered merchant config:', body);
    const config = await this.merchantConfigService.createMerchant(
      body.merchantId,
      body.walletAddress,
      body.supportedNetworks || ['ethereum-mainnet', 'ethereum-sepolia'],
    );

    return {
      merchantId: config.merchantId,
      apiKey: config.apiKey,
      walletAddress: config.walletAddress,
      supportedNetworks: config.supportedNetworks,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getMerchant() {
    return this.merchantConfigService.getMerchant();
  }

  @Get('config/:merchantId')
  @ApiParam({
    name: 'merchantId',
    required: true,
    description: 'Merchant identifier',
  })
  @UseGuards(JwtAuthGuard)
  async getMerchantConfig(@Param('merchantId') merchantId: string) {
    const config =
      await this.merchantConfigService.getMerchantConfig(merchantId);

    return {
      merchantId: config.merchantId,
      walletAddress: config.walletAddress,
      supportedNetworks: config.supportedNetworks,
      currency: config.currency,
      paymentFeePercentage: config.paymentFeePercentage,
      minPaymentAmount: config.minPaymentAmount,
      maxPaymentAmount: config.maxPaymentAmount,
      webhookUrl: config.webhookUrl,
      isActive: config.isActive,
    };
  }

  @Patch('config/:merchantId')
  @ApiParam({
    name: 'merchantId',
    required: true,
    description: 'Merchant identifier',
  })
  @ApiBody({
    schema: {
      example: {
        currency: 'USD',
        paymentFeePercentage: 2.5,
        webhookUrl: 'https://example.com/webhook',
        isActive: true,
      },
    },
  })
  @UseGuards(JwtAuthGuard)
  async updateMerchantConfig(
    @Param('merchantId') merchantId: string,
    @Body() updates: Record<string, any>,
  ) {
    const config = await this.merchantConfigService.updateMerchantConfig(
      merchantId,
      updates,
    );

    return {
      success: true,
      merchantId: config.merchantId,
      updated: Object.keys(updates),
    };
  }

  @Post('regenerate-api-key/:merchantId')
  @ApiParam({
    name: 'merchantId',
    required: true,
    description: 'Merchant identifier',
  })
  @UseGuards(JwtAuthGuard)
  async regenerateApiKey(@Param('merchantId') merchantId: string) {
    const config =
      await this.merchantConfigService.regenerateApiKey(merchantId);

    return {
      merchantId: config.merchantId,
      newApiKey: config.apiKey,
    };
  }

  @Post('deactivate/:merchantId')
  @ApiParam({
    name: 'merchantId',
    required: true,
    description: 'Merchant identifier',
  })
  @UseGuards(JwtAuthGuard)
  async deactivateMerchant(@Param('merchantId') merchantId: string) {
    await this.merchantConfigService.deactivateMerchant(merchantId);

    return { success: true, merchantId, status: 'deactivated' };
  }
}
