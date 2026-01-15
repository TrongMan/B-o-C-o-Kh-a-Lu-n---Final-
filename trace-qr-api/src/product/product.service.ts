import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { LegalEntity } from '../legal-entity/legal-entity.entity';
import { Batch } from '../entities/batch.entity';

import { AuditLogService } from '../audit-log/audit-log.service';
import { AuditAction } from '../audit-log/audit-action.enum';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(Batch)
    private readonly batchRepo: Repository<Batch>,

    @InjectRepository(LegalEntity)
    private readonly legalEntityRepo: Repository<LegalEntity>,

    private readonly auditLogService: AuditLogService,
  ) {}

  // ===================== GET =====================

  async findOne(id: number) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['owner', 'batches', 'legalEntity'],
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  async findAllPaged(
    { page = 1, limit = 20, search = '', sort = 'id:desc' },
    includeDeleted = false,
  ) {
    const qb = this.productRepo.createQueryBuilder('p')
      .leftJoinAndSelect('p.owner', 'o')
      .leftJoinAndSelect('p.legalEntity', 'le');

    if (includeDeleted) qb.withDeleted();
    if (search) {
      qb.andWhere('(p.name ILIKE :s OR p.sku ILIKE :s)', { s: `%${search}%` });
    }

    const [col, dir] = sort.split(':');
    qb.orderBy(`p.${col ?? 'id'}`, dir?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC');

    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { total, items };
  }

  // ===================== CREATE =====================

 async create(dto: any, userId: number) {
  const owner = await this.userRepo.findOneBy({ id: userId });
  if (!owner) throw new NotFoundException('User not found');

  const product = this.productRepo.create({
    name: dto.name,
    sku: dto.sku,
    description: dto.description ?? null,
    certification: dto.certification ?? null,
    usage: dto.usage ?? null,
    ingredients: dto.ingredients ?? null,
    producer: dto.producer ?? null,
    category: dto.category ?? null,
    productStatus: dto.productStatus ?? null,
    certificationIssuer: dto.certificationIssuer ?? null,
    certificateImages: dto.certificateImages ?? null,
    taxCode: dto.taxCode ?? null,
    fakeRealGuide: dto.fakeRealGuide ?? null,
    owner,
  });

  const saved = await this.productRepo.save(product);

  await this.auditLogService.logChange(
    'product',
    saved.id,
    AuditAction.CREATE,
    null,
    saved,
    userId,
  );

  return saved;
}

  // ===================== UPDATE =====================

  async update(id: number, dto: any, userId: number) {
    const product = await this.findOne(id);
    const oldValue = { ...product };

    Object.assign(product, dto);
    const saved = await this.productRepo.save(product);

    await this.auditLogService.logChange(
      'product',
      id,
      AuditAction.UPDATE,
      oldValue,
      saved,
      userId,
    );

    return saved;
  }

  // ===================== DELETE (SOFT) =====================

  async remove(id: number, userId: number) {
    const product = await this.findOne(id);

    // 🔥 QUAN TRỌNG: soft delete batch TRƯỚC
    await this.batchRepo.softDelete({ product: { id } });

    await this.productRepo.softDelete(id);

    await this.auditLogService.logChange(
      'product',
      id,
      AuditAction.DELETE,
      product,
      null,
      userId,
    );

    return { deleted: true, id };
  }

  // ===================== RESTORE =====================

  async restore(id: number, userId: number) {
    const product = await this.productRepo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!product) throw new NotFoundException('Product not found');

    await this.productRepo.restore(id);

    await this.auditLogService.logChange(
      'product',
      id,
      AuditAction.RESTORE,
      null,
      product,
      userId,
    );

    return product;
  }

  // ===================== IMAGE =====================

  async updateImage(id: number, imageUrl: string, userId: number) {
    const product = await this.findOne(id);
    const oldValue = { imageUrl: product.imageUrl };

    product.imageUrl = imageUrl;
    const saved = await this.productRepo.save(product);

    await this.auditLogService.logChange(
      'product',
      id,
      AuditAction.UPDATE_IMAGE,
      oldValue,
      { imageUrl },
      userId,
    );

    return saved;
  }

  // ===================== LEGAL ENTITY =====================

  async setLegalEntity(productId: number, legalEntityId: number, userId: number) {
    const product = await this.findOne(productId);
    const legalEntity = await this.legalEntityRepo.findOneBy({ id: legalEntityId });

    if (!legalEntity) {
      throw new NotFoundException('LegalEntity not found');
    }

    const oldValue = { legalEntityId: product.legalEntity?.id ?? null };
    product.legalEntity = legalEntity;

    const saved = await this.productRepo.save(product);

    await this.auditLogService.logChange(
      'product',
      productId,
      AuditAction.UPDATE,
      oldValue,
      { legalEntityId },
      userId,
    );

    return saved;
  }
}
