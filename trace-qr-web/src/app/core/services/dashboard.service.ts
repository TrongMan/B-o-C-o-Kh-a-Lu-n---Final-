import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface DashboardSummary {
  totalProducts: number;
  totalBatches: number;
  totalQRCodes: number;
  todayScans: number;
  recentScans: {
    id: number;
    createdAt: string;
    location?: string | null;
    device?: string | null;
    qrcode?: {
      code: string;
      product?: { name: string };
    };
  }[];
}



@Injectable({ providedIn: 'root' })
export class DashboardService {
  private base = environment.apiBase;

  constructor(private http: HttpClient) {}

  getDashboardSummary(limit = 5) {
    return this.http.get<DashboardSummary>(
      `${this.base}/dashboard/summary`,
      {
        params: { limit },
      }
    );
  }
}
