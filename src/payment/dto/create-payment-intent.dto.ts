import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePaymentIntentDto {
  @ApiProperty({
    example: 1000,
    description: 'Amount in smallest currency unit (e.g., cents)',
  })
  amount: number;

  @ApiProperty({ example: 'USD', description: 'Currency code' })
  currency: string;

  @ApiProperty({ example: 'client_123', description: 'Client identifier' })
  clientId: string;

  @ApiPropertyOptional({ description: 'Optional metadata object' })
  metadata?: Record<string, any>;

  @ApiPropertyOptional({
    example: 'ethereum-mainnet',
    description: 'Preferred blockchain network',
  })
  blockchainNetwork?: string;
}
