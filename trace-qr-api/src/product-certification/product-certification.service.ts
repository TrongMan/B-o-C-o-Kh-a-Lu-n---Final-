import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductCertification } from './product-certification.entity';
import { Product } from '../entities/product.entity';

@Injectable()
export class ProductCertificationService {
  constructor(
    @InjectRepository(ProductCertification)
    private repo: Repository<ProductCertification>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  async create(
    productId: number,
    dto: {
      name: string;
      issuer?: string;
      fileUrl: string;
    },
  ) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const certification = this.repo.create({
      product,
      name: dto.name,
      issuer: dto.issuer,
      fileUrl: dto.fileUrl,
    });

    return this.repo.save(certification);
  }

  async findByProduct(productId: number) {
    return this.repo.find({
      where: {
        product: { id: productId },
      },
      order: { createdAt: 'DESC' },
    });
  }

  async delete(id: number) {
    const cert = await this.repo.findOneBy({ id });
    if (!cert) {
      throw new NotFoundException('Certification not found');
    }

    await this.repo.delete(id);
    return { deleted: true };
  }
}
