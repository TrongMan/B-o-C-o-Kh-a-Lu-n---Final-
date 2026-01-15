import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupplyChainStep } from './entities/supply-chain-step.entity';
import { Batch } from '../entities/batch.entity';
import { CreateSupplyChainStepDto } from './dto/create-step.dto';

@Injectable()
export class SupplyChainService {
  constructor(
    @InjectRepository(SupplyChainStep)
    private readonly repo: Repository<SupplyChainStep>,
    @InjectRepository(Batch)
    private readonly batchRepo: Repository<Batch>,
  ) {}

  // 1️⃣ Thêm một bước mới vào hành trình
// src/supply-chain/supply-chain.service.ts
async addStep(batchId: number, dto: CreateSupplyChainStepDto) {
  const batch = await this.batchRepo.findOneBy({ id: batchId });
  if (!batch) {
    throw new NotFoundException(`Lô hàng ${batchId} không tồn tại`);
  }

  const step = this.repo.create({
    batchId,
    stepName: dto.stepName,
    location: dto.location,
    actorName: dto.actorName,
    description: dto.description,
    metadata: dto.metadata,
    occurredAt: new Date(dto.occurredAt), // ⭐ CỐT LÕI
  });

  return this.repo.save(step);
}


  // 2️⃣ Lấy toàn bộ lịch sử hành trình của 1 lô hàng
  async getTimeline(batchId: number) {
    return this.repo.find({
      where: { batchId },
      order: {
        occurredAt: 'ASC', // ✅ SẮP XẾP THEO NGÀY THỰC TẾ
      },
    });
  }
}
