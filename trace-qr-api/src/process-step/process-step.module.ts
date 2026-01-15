import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcessStepService } from './process-step.service';
import { ProcessStepController } from './process-step.controller';
import { ProcessStep } from '../entities/process-step.entity';
import { Batch } from '../entities/batch.entity';
import { AuditLogModule } from '../audit-log/audit-log.module'; // [MỚI] Import module này

@Module({
  imports: [
    TypeOrmModule.forFeature([ProcessStep, Batch]),
    AuditLogModule, // [QUAN TRỌNG] Phải import AuditLogModule để dùng được AuditLogService
  ],
  controllers: [ProcessStepController],
  providers: [ProcessStepService],
})
export class ProcessStepModule {}