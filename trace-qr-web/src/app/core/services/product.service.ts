import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Product {
  id: number;
  sku: string;
  name: string;
  description?: string;
  imageUrl?: string | null;

  // --- CÁC TRƯỜNG CŨ ---
  certification?: string | null;
  usage?: string | null;
  ingredients?: string | null;
  
  // --- [ALABAS UPDATE] CÁC TRƯỜNG MỚI (PHÁP LÝ & UX) ---
  certificationIssuer?: string | null; // Đơn vị cấp
  certificateImages?: string | null;   // Ảnh chứng nhận (JSON hoặc URL)
  taxCode?: string | null;             // Mã số thuế
  fakeRealGuide?: string | null;       // Hướng dẫn thật giả (HTML)
  // -----------------------------------------------------

  producer?: string | null;
  category?: string | null;
  productStatus?: string | null;
  owner?: any;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  // Đảm bảo environment.apiBase của Ngài đúng (vd: http://localhost:3000)
  private readonly base = `${environment.apiBase}/product`;

  constructor(private http: HttpClient) {}

  list(params: any = {}): Observable<Product[]> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) p = p.set(k, String(v));
    });

    return this.http.get<any>(this.base, { params: p }).pipe(
      map((res) => {
        // Xử lý các dạng trả về khác nhau của API (Pagination hoặc Array)
        if (Array.isArray(res)) return res;
        if (Array.isArray(res?.items)) return res.items;
        if (Array.isArray(res?.data)) return res.data;
        return [];
      })
    );
  }

  // Các hàm ListRaw, Get, Create, Update, Remove giữ nguyên logic cũ
  listRaw(params: any = {}): Observable<any> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) p = p.set(k, String(v));
    });
    return this.http.get<any>(this.base, { params: p });
  }

  listAll() {
    return this.listRaw({ limit: 9999 });
  }

  get(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  create(dto: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(this.base, dto);
  }

  update(id: number, dto: Partial<Product>): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/${id}`, dto);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  // Upload ảnh (Backend đã sửa Controller để nhận key 'file')
  uploadImage(id: number, formData: FormData) {
    return this.http.post<{ imageUrl: string }>(
      `${this.base}/${id}/image`,
      formData
    );
  }
}