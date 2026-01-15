import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QrcodeService } from './qrcode.service';
import { QrcodeController } from './qrcode.controller';
import { TraceController } from '../product/trace.controller'; // [MỚI] Import Controller Public
import { QRCode } from '../entities/qrcode.entity';
import { Product } from '../entities/product.entity';
import { Batch } from '../entities/batch.entity';
import { AuditLogModule } from '../audit-log/audit-log.module';


@Module({
  imports: [
    // Import đủ các Entity để Service và Controller có thể truy vấn
    TypeOrmModule.forFeature([QRCode, Product, Batch]), AuditLogModule,
  ],
  controllers: [
    QrcodeController, // Controller quản lý (Admin/Staff)
    TraceController   // [MỚI] Controller công khai (Người dùng quét mã)
  ],
  providers: [QrcodeService],
  exports: [QrcodeService],
})
export class QrcodeModule {}