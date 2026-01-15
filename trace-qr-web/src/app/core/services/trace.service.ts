import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

// ===================================================================
// ENUM
// ===================================================================
export enum TraceStageType {
  FARM = 'FARM',
  PROCESSING = 'PROCESSING',
  PACKING = 'PACKING',
  TRANSPORT = 'TRANSPORT',
  DISTRIBUTION = 'DISTRIBUTION',
  RETAIL = 'RETAIL',
  OTHER = 'OTHER',
}

// ===================================================================
// STEP (TIMELINE)
// ===================================================================
export interface TraceStep {
  id: number;

  /** Thứ tự hiển thị (map từ stepOrder backend) */
  order: number;

  stepName: string;
  description?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;

  // Timeline / Map / Icon
  stageType?: TraceStageType | string;
  locationCoordinates?: string | null;
  transportInfo?: string | null;
  responsiblePerson?: string | null;

  // 🔥 [YÊU CẦU 1] BƯỚC HIỆN TẠI (BACKEND ĐÃ TRẢ)
  isCurrent?: boolean;
}

// ===================================================================
// BATCH
// ===================================================================
export interface TraceBatch {
  id: number;
  batchCode: string;

  productionDate: string | null;
  expiryDate: string | null;

  quantity?: number | null;
  unit?: string | null;

  /**
   * Backend mới trả steps (đã map từ processSteps)
   * processSteps giữ lại để backward-compatible
   */
  steps?: TraceStep[];
  processSteps?: TraceStep[];
}

// ===================================================================
// PRODUCT
// ===================================================================
export interface TraceProduct {
  id: number;
  name: string;
  sku: string | null;
  imageUrl: string | null;
  description: string | null;

  certification?: string | null;
  certificationIssuer?: string | null;
  taxCode?: string | null;

  fakeRealGuide?: string | null;

  usage?: string | null;
  ingredients?: string | null;
  producer?: string | null;
  category?: string | null;
  productStatus?: string | null;
  origin?: string | null;
}

// ===================================================================
// TRACE RESPONSE
// ===================================================================
export interface TraceResponse {
  /** Mã QR */
  code?: string;
  qrCode?: string;

  /** Sản phẩm */
  product: TraceProduct;

  /** Lô đang active */
  activeBatchCode?: string;

  /** 1 lô (legacy) */
  batch?: TraceBatch;

  /** Danh sách lô (chuẩn) */
  batches?: TraceBatch[];

  /** Timeline đang hiển thị */
  steps?: TraceStep[];

  /** Lịch sử quét (raw từ backend) */
  scanLogs?: {
    at?: string;
    ip?: string;
    ua?: string;
  }[];

  /** Scan logs đã map cho HTML */
  scans?: {
    createdAt?: string;
    location?: string | null;
    device?: string;
  }[];
}

// ===================================================================
// SERVICE
// ===================================================================
@Injectable({ providedIn: 'root' })
export class TraceService {
  private readonly pub = `${environment.apiBase}/public`;

  constructor(private http: HttpClient) {}

  traceByCode(code: string): Observable<TraceResponse> {
    const safeCode = encodeURIComponent(code.trim());
    return this.http.get<TraceResponse>(`${this.pub}/trace/${safeCode}`);
  }

  // trace.service.ts
recordScan(code: string) {
  const safeCode = encodeURIComponent(code.trim());
  return this.http.post(
    `${environment.apiBase}/scanlog/by-code/${safeCode}`,
    {
      device: navigator.userAgent,
    }
  );
}

getTimeline(batchId: number) {
  return this.http.get<any[]>(
    `${environment.apiBase}/supply-chain/${batchId}`
  );
}



}
