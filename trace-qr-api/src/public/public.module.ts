import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PublicController } from './public.controller';
import { PublicService } from './public.service';
import { QRCode } from '../entities/qrcode.entity';
import { ScanlogModule } from '../scanlog/scanlog.module';
import { SupplyChainModule } from '../supply-chain/supply-chain.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([QRCode]),
    ScanlogModule, // ⭐⭐⭐ IMPORT MODULE CHỨA ScanlogService
    SupplyChainModule,
  ],
  controllers: [PublicController],
  providers: [PublicService],
})
export class PublicModule {}
