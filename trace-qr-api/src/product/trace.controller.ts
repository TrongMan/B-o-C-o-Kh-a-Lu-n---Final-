import {
  Controller,
  Get,
  Param,
  NotFoundException,
  GoneException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QRCode } from '../entities/qrcode.entity';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('public-trace')
@Controller('public/trace')
export class TraceController {
  constructor(
    @InjectRepository(QRCode)
    private readonly qrRepo: Repository<QRCode>,
  ) {}

  @Get(':code')
  @ApiOperation({ summary: 'Lấy thông tin truy xuất nguồn gốc (Scan QR)' })
  async getTraceInfo(@Param('code') code: string) {
    const qr = await this.qrRepo.findOne({
      where: { code },
      relations: {
        batch: {
          product: true,
          processSteps: true,
        },
      },
      withDeleted: false,
    });

    // 1️⃣ QR không tồn tại / bị xoá
    if (!qr || qr.deletedAt || !qr.isActive) {
      throw new NotFoundException('QR không tồn tại hoặc đã bị vô hiệu');
    }

    // 2️⃣ Batch đã bị xoá → 410
    if (qr.batch.deletedAt) {
      throw new GoneException('Lô hàng đã bị huỷ');
    }

    return {
      qrCode: qr.code,
      product: qr.batch.product,
      batch: qr.batch,
      processSteps: qr.batch.processSteps,
    };
  }
}
