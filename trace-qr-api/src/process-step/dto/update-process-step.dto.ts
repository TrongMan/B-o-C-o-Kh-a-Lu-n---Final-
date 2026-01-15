import { PartialType } from '@nestjs/swagger';   
import { CreateProcessStepDto } from './create-process-step.dto';
import { StageType } from '../../entities/process-step.entity';

export class UpdateProcessStepDto {
  stepName?: string;
  description?: string;
  stepOrder?: number;
  
  // [ALABAS NOTE]: Bổ sung trường mới để cho phép Update
  stageType?: StageType;
  locationCoordinates?: string;
  transportInfo?: string;
  responsiblePerson?: string;
  // -------------------------------------------------

  startedAt?: string;
  finishedAt?: string;
  meta?: Record<string, any>;
  batchId?: number;
}