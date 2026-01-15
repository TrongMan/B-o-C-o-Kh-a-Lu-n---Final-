import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { ScanLog } from '../entities/scanlog.entity';
import { QRCode } from '../entities/qrcode.entity';

@Injectable()
export class ScanlogService {
  constructor(
    @InjectRepository(ScanLog)
    private readonly scanlogRepo: Repository<ScanLog>,
  ) {}

  async logScan(
    qrcode: QRCode,
    meta?: {
      ip?: string;
      userAgent?: string;
      location?: string;
      device?: string;
    },
  ) {
    if (!qrcode) {
      throw new BadRequestException('qrcode is required');
    }

    const entity = new ScanLog();
    entity.qrcode = qrcode;

    // ❗ CHỈ DÙNG undefined – TUYỆT ĐỐI KHÔNG null
    entity.ip = meta?.ip;
    entity.userAgent = meta?.userAgent;
    entity.location = meta?.location;
    entity.device = meta?.device;

    return this.scanlogRepo.save(entity);
  }

  async listByQrId(qrId: number, limit = 10) {
    return this.scanlogRepo.find({
      where: { qrcode: { id: qrId } },
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 50),
    });
  }

  async getDashboardSummary(limit = 5) {
  const now = new Date();

  const startOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const endOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  );

  const todayCount = await this.scanlogRepo.count({
    where: {
      createdAt: Between(startOfDay, endOfDay),
    },
  });

  const recent = await this.scanlogRepo.find({
    relations: {
      qrcode: {
        batch: {
          product: true,
        },
      },
    },
    order: {
      createdAt: 'DESC',
    },
    take: Math.min(limit, 10),
  });

  return {
    todayCount,
    recent,
  };
}

}
