import {
  Injectable,
  NotFoundException,
  GoneException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { QRCode } from '../entities/qrcode.entity';
import { TraceResponseDto } from './dto/trace-response.dto';
import { ScanlogService } from '../scanlog/scanlog.service';
import { SupplyChainService } from '../supply-chain/supply-chain.service';


@Injectable()
export class PublicService {
  constructor(
    @InjectRepository(QRCode)
    private readonly qrRepo: Repository<QRCode>,
    private readonly scanlogService: ScanlogService,
    private readonly supplyChainService: SupplyChainService,
  ) {}

// src/public/public.service.ts

async traceByCode(code: string, meta?: { ip?: string; userAgent?: string }) {
  const qr = await this.qrRepo.findOne({
    where: { code },
    relations: [
      'batch',
      'batch.product',
      'batch.processSteps',
    ],
    
  });

  if (!qr || !qr.batch) {
    throw new NotFoundException('QR code not found');
  }

  const batch = qr.batch;

  const timeline = batch
  ? await this.supplyChainService.getTimeline(batch.id)
  : [];


  // 🔥 MAP PROCESS STEP → TRACE STEP
  const steps = (batch.processSteps || [])
    .sort((a, b) => a.stepOrder - b.stepOrder)
    .map((s) => ({
      id: s.id,
      order: s.stepOrder,
      stepName: s.stepName,
      description: s.description,
      startedAt: s.startedAt,
      finishedAt: s.finishedAt,
      stageType: s.stageType,
      locationCoordinates: s.locationCoordinates,
      transportInfo: s.transportInfo,
      responsiblePerson: s.responsiblePerson,
      
    }));

  return {
    code: qr.code,
    qrCode: qr.code,
    

    product: {
      id: batch.product.id,
      name: batch.product.name,
      sku: batch.product.sku,
      imageUrl: batch.product.imageUrl,
      description: batch.product.description,
      certification: batch.product.certification,
      certificationIssuer: batch.product.certificationIssuer,
      fakeRealGuide: batch.product.fakeRealGuide,
      producer: batch.product.producer,
      category: batch.product.category,
      productStatus: batch.product.productStatus,
    },

    activeBatchCode: batch.batchCode,

    batches: [
      {
        id: batch.id,
        batchCode: batch.batchCode,
        productionDate: batch.productionDate,
        expiryDate: batch.expiryDate,
        quantity: batch.quantity,
        unit: batch.unit,

    
        steps,
      },
    ],
    
    timeline,
    
    

    // cho backward compatibility
    steps,
  };
  
}


}
