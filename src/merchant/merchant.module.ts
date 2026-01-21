import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MerchantController } from './merchant.controller';
import { MerchantConfigService } from '../config/merchant-config.service';
import { MerchantConfigSchema } from '../config/schemas/merchant-config.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'MerchantConfig', schema: MerchantConfigSchema },
    ]),
  ],
  controllers: [MerchantController],
  providers: [MerchantConfigService],
  exports: [MerchantConfigService],
})
export class MerchantModule {}
