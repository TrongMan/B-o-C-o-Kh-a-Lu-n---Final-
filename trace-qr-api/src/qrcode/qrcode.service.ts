import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QRCode } from '../entities/qrcode.entity';
import { Batch } from '../entities/batch.entity';
import * as crypto from 'crypto';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AuditAction } from '../audit-log/audit-action.enum';

const genCode = () =>
  'QR-' + crypto.randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase();

@Injectable()
export class QrcodeService {
  constructor(
    @InjectRepository(QRCode)
    private readonly repo: Repository<QRCode>,

    @InjectRepository(Batch)
    private readonly batchRepo: Repository<Batch>,

    private readonly auditLogService: AuditLogService,
  ) {}

  // ======================================================
  // LIST / PAGINATION
  // ======================================================
  async findAllPaged(opts: {
    page?: number;
    limit?: number;
    q?: string;
    includeDeleted?: boolean;
    productId?: number;
    batchId?: number;
  }) {
    const p = Math.max(1, Number(opts.page) || 1);
    const l = Math.min(200, Math.max(1, Number(opts.limit) || 10));

    const qb = this.repo
      .createQueryBuilder('q')
      .leftJoinAndSelect('q.batch', 'b')
      .leftJoinAndSelect('b.product', 'p')
      .orderBy('q.id', 'DESC')
      .skip((p - 1) * l)
      .take(l);

    if (opts.includeDeleted) qb.withDeleted();
    if (opts.batchId) qb.andWhere('b.id = :bid', { bid: opts.batchId });
    if (opts.productId) qb.andWhere('p.id = :pid', { pid: opts.productId });

    if (opts.q) {
      const q = `%${opts.q.toLowerCase()}%`;
      qb.andWhere(
        `(lower(q.code) LIKE :q OR lower(b.batchCode) LIKE :q OR lower(p.name) LIKE :q)`,
        { q },
      );
    }

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: p, limit: l };
  }

  // ======================================================
  // CREATE QR
  // ======================================================
  async create(batchId: number, quantity = 1, userId?: number) {
    const batch = await this.batchRepo.findOne({ where: { id: batchId } });
    if (!batch) throw new NotFoundException('Batch not found');
    if (batch.deletedAt)
      throw new BadRequestException('Batch has been deleted');

    const result: QRCode[] = [];

    for (let i = 0; i < quantity; i++) {
      const qr = this.repo.create({
        code: genCode(),
        batch,
        isActive: true,
      });

      const saved = await this.repo.save(qr);

      await this.auditLogService.logChange(
        'qrcode',
        saved.id,
        AuditAction.CREATE,
        null,
        saved,
        userId,
      );

      result.push(saved);
    }

    return quantity === 1 ? result[0] : result;
  }

  // ======================================================
  // FIND
  // ======================================================
  async findOne(id: number) {
    const qr = await this.repo.findOne({
      where: { id },
      relations: { batch: { product: true } },
    });
    if (!qr) throw new NotFoundException('QR not found');
    return qr;
  }

  async findByCode(code: string) {
    const qr = await this.repo.findOne({
      where: { code },
      relations: { batch: { product: true } },
    });
    if (!qr) throw new NotFoundException('QR not found');
    return qr;
  }

  // ======================================================
  // ENABLE / DISABLE
  // ======================================================
  async disable(id: number, userId?: number) {
    const qr = await this.repo.findOne({ where: { id } });
    if (!qr || qr.deletedAt)
      throw new NotFoundException('QR not found');

    const before = { ...qr };

    qr.isActive = false;
    await this.repo.save(qr);

    await this.auditLogService.logChange(
      'qrcode',
      id,
      AuditAction.UPDATE,
      before,
      qr,
      userId,
    );
  }

  async enable(id: number, userId?: number) {
    const qr = await this.repo.findOne({ where: { id } });
    if (!qr || qr.deletedAt)
      throw new NotFoundException('QR not found');

    const before = { ...qr };

    qr.isActive = true;
    await this.repo.save(qr);

    await this.auditLogService.logChange(
      'qrcode',
      id,
      AuditAction.UPDATE,
      before,
      qr,
      userId,
    );
  }

  // ======================================================
  // DELETE / RESTORE
  // ======================================================
  async remove(id: number, userId?: number) {
    const before = await this.repo.findOne({ where: { id } });
    if (!before) throw new NotFoundException('QR not found');

    await this.auditLogService.logChange(
      'qrcode',
      id,
      AuditAction.DELETE,
      before,
      null,
      userId,
    );

    await this.repo.softDelete(id);

    return { deleted: true, id };
  }

  async restore(id: number, userId?: number) {
    const before = await this.repo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!before) throw new NotFoundException('QR not found');

    await this.repo.restore(id);

    const after = await this.repo.findOne({ where: { id } });

    await this.auditLogService.logChange(
      'qrcode',
      id,
      AuditAction.RESTORE,
      before,
      after,
      userId,
    );

    return after;
  }
}
