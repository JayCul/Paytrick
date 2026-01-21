import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigService } from './config.service';
import { MerchantConfigService } from './merchant-config.service';
import { MerchantConfigSchema } from './schemas/merchant-config.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'MerchantConfig', schema: MerchantConfigSchema },
    ]),
  ],
  providers: [ConfigService, MerchantConfigService],
  exports: [ConfigService, MerchantConfigService],
})
export class ConfigModule {}
