import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';

import { Product } from '../entities/product.entity';
import { Batch } from '../entities/batch.entity';
import { QRCode } from '../entities/qrcode.entity';
import { ScanLog } from '../entities/scanlog.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(Batch)
    private readonly batchRepo: Repository<Batch>,

    @InjectRepository(QRCode)
    private readonly qrRepo: Repository<QRCode>,

    @InjectRepository(ScanLog)
    private readonly scanRepo: Repository<ScanLog>,
  ) {}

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

    const [
      totalProducts,
      totalBatches,
      totalQRCodes,
      todayScans,
      recentScans,
    ] = await Promise.all([
      // ======================
      // Tổng số
      // ======================
      this.productRepo.count(),
      this.batchRepo.count(),
      this.qrRepo.count(),

      // ======================
      // Lượt quét hôm nay
      // ⚠️ FIELD ĐÚNG: createdAt
      // ======================
      this.scanRepo.count({
        where: {
          createdAt: Between(startOfDay, endOfDay),
        },
      }),

      // ======================
      // Hoạt động gần đây
      // ⚠️ FIELD ĐÚNG: createdAt
      // ======================
      this.scanRepo.find({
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
      }),
    ]);

    return {
      totalProducts,
      totalBatches,
      totalQRCodes,
      todayScans,
      recentScans,
    };
  }
}
