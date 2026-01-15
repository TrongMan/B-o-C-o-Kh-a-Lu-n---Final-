// Enum này phải khớp 100% với Backend
export enum StageType {
  FARM = 'FARM',
  PROCESSING = 'PROCESSING',
  PACKING = 'PACKING',
  TRANSPORT = 'TRANSPORT',
  DISTRIBUTION = 'DISTRIBUTION',
  RETAIL = 'RETAIL',
  OTHER = 'OTHER'
}

export interface ProcessStep {
  id: number;
  batchId: number;
  stepName: string;
  stepOrder: number;
  description?: string;
  
  // [ALABAS UPDATE]: Các trường MỚI cho chức năng Timeline & Vận chuyển
  stageType?: StageType;           // Loại công đoạn (để vẽ icon)
  locationCoordinates?: string;    // Tọa độ GPS
  transportInfo?: string;          // Biển số xe/Nhà xe
  responsiblePerson?: string;      // Người phụ trách

  startedAt?: string;
  finishedAt?: string;
  meta?: any;
  createdAt?: string;
  updatedAt?: string;
}