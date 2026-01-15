import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../entities/batch.entity';
import { Product } from '../entities/product.entity';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AuditAction } from '../audit-log/audit-action.enum';

@Injectable()
export class BatchService {
  constructor(
    @InjectRepository(Batch) private readonly repo: Repository<Batch>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    private readonly auditLogService: AuditLogService,
  ) {}

  async create(dto: CreateBatchDto, _ownerId?: number) {
    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('product not found');

    const entity = this.repo.create({
      batchCode: dto.batchCode,
      productionDate: dto.productionDate ? new Date(dto.productionDate) : undefined,
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      
      // [MỚI] Lưu số lượng (Mặc định 0 nếu không nhập)
      quantity: (dto as any).quantity ?? 0,
      // [MỚI] Lưu đơn vị (Mặc định 'Mã QR' nếu không nhập)
      unit: (dto as any).unit ?? 'Mã QR',
      
      product,
    });
    const saved = await this.repo.save(entity);

// ===== AUDIT LOG: CREATE =====
await this.auditLogService.logChange(
  'batch',                  // tableName
  saved.id,                 // recordId
  AuditAction.CREATE,       // action
  null,                     // oldValue (CREATE luôn null)
  saved,                    // newValue
  _ownerId ?? null,         // user tạo
);

return this.findOne(saved.id);
  }

  async findAll(
    page = 1,
    limit = 10,
    productId?: number,
    includeDeleted = false,
    q?: string,
    sort?: string,
  ): Promise<{ total: number; items: Batch[] }> {
    const p = Math.max(+page || 1, 1);
    const l = Math.min(Math.max(+limit || 10, 1), 200);

    const qb = this.repo.createQueryBuilder('b')
      .leftJoinAndSelect('b.product', 'prod')
      .select(['b', 'prod'])
      .distinct(true)
      .orderBy('b.id', 'DESC');

    if (includeDeleted) qb.withDeleted();
    qb.skip((p - 1) * l).take(l);

    if (productId) qb.andWhere('prod.id = :pid', { pid: productId });
    
    if (q) qb.andWhere('LOWER(b.batchCode) LIKE :q', { q: `%${q.toLowerCase()}%` });

    if (sort) {
      const [col, dirRaw = 'DESC'] = sort.split(':');
      const dir = dirRaw.toUpperCase();
      const allowCols: Record<string, string> = {
        id: 'b.id',
        batchCode: 'b.batchCode',
        productionDate: 'b.productionDate',
        expiryDate: 'b.expiryDate',
        createdAt: 'b.createdAt',
      };
      const allowDir = ['ASC', 'DESC'];
      if (allowCols[col] && allowDir.includes(dir)) {
        qb.orderBy(allowCols[col], dir as 'ASC' | 'DESC');
      }
    }

    const [items, total] = await qb.getManyAndCount();
    return { total, items };
  }

  async findOne(id: number) {
    const b = await this.repo.findOne({ where: { id }, relations: ['product'] });
    if (!b) throw new NotFoundException('batch not found');
    return b;
  }

  async update(
  id: number,
  dto: UpdateBatchDto,
  userId?: number,
) {
  const entity = await this.findOne(id);

  // ✅ SNAPSHOT CŨ
  const oldValue = JSON.parse(JSON.stringify(entity));

  // ===== APPLY UPDATE =====
  if (dto.productId !== undefined) {
    const p = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!p) throw new NotFoundException('product not found');
    entity.product = p;
  }

  if (dto.batchCode !== undefined) entity.batchCode = dto.batchCode;
  if (dto.productionDate !== undefined)
    entity.productionDate = new Date(dto.productionDate);
  if (dto.expiryDate !== undefined)
    entity.expiryDate = new Date(dto.expiryDate);
  if ((dto as any).quantity !== undefined)
    entity.quantity = (dto as any).quantity;
  if ((dto as any).unit !== undefined)
    entity.unit = (dto as any).unit;

  const newValue = await this.repo.save(entity);

  // ===== AUDIT LOG =====
  await this.auditLogService.logChange(
    'batch',
    newValue.id,
    AuditAction.UPDATE,
    oldValue,
    newValue,
    userId ?? null,
  );

  return this.findOne(newValue.id);
}


 

  async restore(id: number) {
    const has = await this.repo.findOne({ where: { id }, withDeleted: true });
    if (!has) throw new NotFoundException('batch not found');
    await this.repo.restore(id);
    return this.findOne(id);
  }

  async remove(id: number, userId?: number) {
  const before = await this.findOne(id); // snapshot trước khi xoá

  await this.repo.softDelete(id);

  await this.auditLogService.logChange(
    'batch',                 
    id,                    
    AuditAction.DELETE,      
    before,                  
    null,                    
    userId ?? null,
  );

  return { deleted: true, id };
}

  
}

