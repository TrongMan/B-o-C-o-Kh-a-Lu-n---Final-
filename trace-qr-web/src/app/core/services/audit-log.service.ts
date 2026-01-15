import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';


export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'RESTORE';


export interface AuditLog {
  id: number;


  entityName: string;


  recordId: number | null;


  action: AuditAction;

  /** Giá trị cũ (JSON string hoặc null) */
  oldValue: string | null;

  /** Giá trị mới (JSON string hoặc null) */
  newValue: string | null;

  /** User thực hiện (null = system) */
  updatedBy: number | null;

  /** Thời gian ghi log */
  createdAt: string;

  /** (OPTIONAL) nếu sau này backend join user */
  updaterName?: string;
}

// =====================================================
// SERVICE
// =====================================================
@Injectable({ providedIn: 'root' })
export class AuditLogService {
  /** Phải khớp @Controller('audit-logs') backend */
  private readonly apiUrl = `${environment.apiBase}/audit-logs`;

  constructor(private readonly http: HttpClient) {}

  /**
   * Lấy danh sách audit logs
   * @param params filter entity / record / limit
   */
  getLogs(params: {
    entityName?: string;
    recordId?: number;
    limit?: number;
  } = {}): Observable<AuditLog[]> {
    let httpParams = new HttpParams();

    if (params.entityName) {
      httpParams = httpParams.set('entityName', params.entityName);
    }

    if (params.recordId !== undefined) {
      httpParams = httpParams.set('recordId', String(params.recordId));
    }

    if (params.limit) {
      httpParams = httpParams.set('limit', String(params.limit));
    }

    return this.http.get<AuditLog[]>(this.apiUrl, {
      params: httpParams,
    });
  }
}
