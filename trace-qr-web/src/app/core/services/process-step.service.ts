import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { ProcessStep } from '../models/process-step.model'; // [QUAN TRỌNG]: Import Model vừa tạo

@Injectable({ providedIn: 'root' })
export class ProcessStepService {
  // Đường dẫn API (Khớp với Controller Backend: @Controller('process-step'))
  private readonly base = `${environment.apiBase}/process-step`;

  constructor(private http: HttpClient) {}

  /**
   * Lấy danh sách bước quy trình (Có phân trang & Lọc)
   * @param params { batchId, page, limit, sort... }
   */
  list(params: any = {}): Observable<{ items: ProcessStep[]; total: number }> {
    let p = new HttpParams();
    
    // Chuyển đổi object params thành HttpParams
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        p = p.set(k, String(v));
      }
    });

    // Mặc định sắp xếp theo thứ tự bước nếu không có sort
    if (!p.has('sort')) {
      p = p.set('sort', 'stepOrder:ASC');
    }

    return this.http.get<{ items: ProcessStep[]; total: number }>(this.base, { params: p });
  }

  /**
   * Lấy chi tiết 1 bước (Dùng cho Form Edit)
   */
  getOne(id: number): Observable<ProcessStep> {
    return this.http.get<ProcessStep>(`${this.base}/${id}`);
  }

  /**
   * Tạo mới bước (Kèm StageType, GPS, Vận chuyển...)
   */
  create(dto: Partial<ProcessStep>): Observable<ProcessStep> {
    return this.http.post<ProcessStep>(this.base, dto);
  }

  /**
   * Cập nhật bước
   */
  update(id: number, dto: Partial<ProcessStep>): Observable<ProcessStep> {
    return this.http.patch<ProcessStep>(`${this.base}/${id}`, dto);
  }

  /**
   * Xóa mềm
   */
  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  /**
   * Khôi phục (Nếu cần)
   */
  restore(id: number): Observable<ProcessStep> {
    return this.http.patch<ProcessStep>(`${this.base}/${id}/restore`, {});
  }
}