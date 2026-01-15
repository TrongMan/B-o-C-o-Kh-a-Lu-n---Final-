import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProcessStep } from '../entities/process-step.entity';
import { Batch } from '../entities/batch.entity';
import { CreateProcessStepDto } from './dto/create-process-step.dto';
import { UpdateProcessStepDto } from './dto/update-process-step.dto';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AuditAction } from '../audit-log/audit-action.enum';

@Injectable()
export class ProcessStepService {
  constructor(
    @InjectRepository(ProcessStep)
    private readonly repo: Repository<ProcessStep>,
    @InjectRepository(Batch)
    private readonly batchRepo: Repository<Batch>,
    private readonly auditLogService: AuditLogService,
  ) {}

  private toDate(v?: string | Date | null) {
    if (v === undefined) return undefined;
    if (v === null || v === '') return null as any;
    return v instanceof Date ? v : new Date(v);
  }

  async create(dto: CreateProcessStepDto) {
    const batch = await this.batchRepo.findOne({ where: { id: dto.batchId } });
    if (!batch) throw new NotFoundException('batch not found');

    const entity = this.repo.create({
      batch,
      stepName: dto.stepName,
      stepOrder: dto.stepOrder ?? 1,
      description: dto.description,
      startedAt: this.toDate(dto.startedAt),
      finishedAt: this.toDate(dto.finishedAt),
      meta: dto.meta ?? {},

      stageType: dto.stageType,
      locationCoordinates: dto.locationCoordinates,
      transportInfo: dto.transportInfo,
      responsiblePerson: dto.responsiblePerson,
    });

    const saved = await this.repo.save(entity);

    await this.auditLogService.logChange(
      'process_step',
      saved.id,
      AuditAction.CREATE,
      null,
      saved,
      null,
    );

    return this.findOne(saved.id);
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    batchId?: number;
    q?: string;
    sort?: string;
    includeDeleted?: string;
  }) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 200);

    const qb = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.batch', 'b');

    if (query.includeDeleted === 'true') qb.withDeleted();
    if (query.batchId) qb.andWhere('b.id = :bid', { bid: query.batchId });
    if (query.q) {
      qb.andWhere(
        '(LOWER(s.stepName) LIKE :q OR LOWER(s.description) LIKE :q)',
        { q: `%${query.q.toLowerCase()}%` },
      );
    }

    const sortable = new Set([
      'id',
      'stepName',
      'stepOrder',
      'startedAt',
      'finishedAt',
      'createdAt',
    ]);

    let sortCol = 'id';
    let sortDir: 'ASC' | 'DESC' = 'DESC';

    if (query.sort) {
      const [c, d] = query.sort.split(':');
      if (sortable.has(c)) sortCol = c;
      if ((d || '').toUpperCase() === 'ASC') sortDir = 'ASC';
    }

    qb.orderBy(`s.${sortCol}`, sortDir);
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(id: number) {
    const step = await this.repo.findOne({
      where: { id },
      relations: ['batch'],
    });
    if (!step) throw new NotFoundException(`ProcessStep ${id} not found`);
    return step;
  }

  async update(id: number, dto: UpdateProcessStepDto) {
    const step = await this.findOne(id);
    const oldValue = { ...step };

    if (dto.batchId !== undefined) {
      const batch = await this.batchRepo.findOne({
        where: { id: dto.batchId },
      });
      if (!batch) throw new NotFoundException('batch not found');
      step.batch = batch;
    }

    if (dto.stepName !== undefined) step.stepName = dto.stepName;
    if (dto.stepOrder !== undefined) step.stepOrder = dto.stepOrder;
    if (dto.description !== undefined) step.description = dto.description;
    if (dto.startedAt !== undefined)
      step.startedAt = this.toDate(dto.startedAt) as any;
    if (dto.finishedAt !== undefined)
      step.finishedAt = this.toDate(dto.finishedAt) as any;
    if (dto.meta !== undefined) step.meta = dto.meta;

    if (dto.stageType !== undefined) step.stageType = dto.stageType;
    if (dto.locationCoordinates !== undefined)
      step.locationCoordinates = dto.locationCoordinates;
    if (dto.transportInfo !== undefined)
      step.transportInfo = dto.transportInfo;
    if (dto.responsiblePerson !== undefined)
      step.responsiblePerson = dto.responsiblePerson;

    const saved = await this.repo.save(step);

    await this.auditLogService.logChange(
      'process_step',
      saved.id,
      AuditAction.UPDATE,
      oldValue,
      saved,
      null,
    );

    return this.findOne(saved.id);
  }

  async remove(id: number) {
    const exists = await this.findOne(id);
    await this.repo.softDelete(id);

    await this.auditLogService.logChange(
      'process_step',
      id,
      AuditAction.DELETE,
      exists,
      null,
      null,
    );

    return { deleted: true, id };
  }

  async restore(id: number) {
    const has = await this.repo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!has) throw new NotFoundException(`ProcessStep ${id} not found`);

    await this.repo.restore(id);

    await this.auditLogService.logChange(
      'process_step',
      id,
      AuditAction.RESTORE,
      null,
      has,
      null,
    );

    return this.findOne(id);
  }
}
