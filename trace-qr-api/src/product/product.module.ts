import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { QRCode } from '../entities/qrcode.entity';
import { LegalEntity } from '../legal-entity/legal-entity.entity'; // Import Entity

import { AuditLogModule } from '../audit-log/audit-log.module';
import { MinioModule } from '../minio/minio.module';
import { LegalEntityModule } from '../legal-entity/legal-entity.module';
import { Batch } from '../entities/batch.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      User,
      Batch,
      LegalEntity,
    ]),
    AuditLogModule,
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
