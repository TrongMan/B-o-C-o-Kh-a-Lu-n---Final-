// src/batch/batch.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Batch } from '../entities/batch.entity';
import { Product } from '../entities/product.entity';
import { BatchService } from './batch.service';
import { BatchController } from './batch.controller';
import { AuditLogModule } from '../audit-log/audit-log.module';


@Module({
  imports: [TypeOrmModule.forFeature([Batch, Product, ])  , AuditLogModule],
  controllers: [BatchController],
  providers: [BatchService],
  exports: [BatchService], 
})
export class BatchModule {}
