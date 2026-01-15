import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductCertification } from './product-certification.entity';
import { ProductCertificationService } from './product-certification.service';
import { ProductCertificationController } from './product-certification.controller';
import { Product } from '../entities/product.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductCertification,
      Product,
    ]),
  ],
  providers: [ProductCertificationService],
  controllers: [ProductCertificationController],
})
export class ProductCertificationModule {}
