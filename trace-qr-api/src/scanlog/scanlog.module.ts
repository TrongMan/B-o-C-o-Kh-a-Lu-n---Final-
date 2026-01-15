import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ScanLog } from '../entities/scanlog.entity';
import { QRCode } from '../entities/qrcode.entity';
import { ScanlogService } from './scanlog.service';
import { ScanlogController } from './scanlog.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ScanLog,
      QRCode, // ⭐⭐⭐ BẮT BUỘC – THIẾU LÀ CHẾT
    ]),
  ],
  controllers: [ScanlogController],
  providers: [ScanlogService],
  exports: [ScanlogService],
})
export class ScanlogModule {}
