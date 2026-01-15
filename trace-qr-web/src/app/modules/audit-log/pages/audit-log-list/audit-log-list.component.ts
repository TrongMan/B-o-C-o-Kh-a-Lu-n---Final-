import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import {
  AuditLogService,
  AuditLog,
} from '../../../../core/services/audit-log.service';

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-log-list.component.html',
  styleUrls: ['./audit-log-list.component.scss'],
})
export class AuditLogListComponent implements OnInit, OnDestroy {
  logs: AuditLog[] = [];
  loading = false;

  /** Hủy subscription khi component bị destroy */
  private destroy$ = new Subject<void>();

  constructor(private auditService: AuditLogService) {}

  /* =========================
   *  LIFECYCLE
   * ========================= */

  ngOnInit(): void {
    this.loadLogs();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /* =========================
   *  LOAD DATA
   * ========================= */

  loadLogs(): void {
    this.loading = true;

    this.auditService
      .getLogs({ limit: 50 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          if (Array.isArray(res)) {
            this.logs = res;
          } else if (res?.data && Array.isArray(res.data)) {
            this.logs = res.data;
          } else if (res?.items && Array.isArray(res.items)) {
            this.logs = res.items;
          } else {
            console.warn('[AuditLog] Cấu trúc API không khớp:', res);
            this.logs = [];
          }

          this.loading = false;
        },
        error: (err) => {
          console.error('[AuditLog] Lỗi tải dữ liệu:', err);
          this.logs = [];
          this.loading = false;
        },
      });
  }

  /* ============================================================
   *  CHI TIẾT THAY ĐỔI – CORE LOGIC
   * ============================================================ */

  /**
   * Lấy danh sách field thay đổi (chỉ field THỰC SỰ khác)
   */
  getChangedFields(
    oldValue: any,
    newValue: any,
  ): Array<{ field: string; oldVal: any; newVal: any }> {
    if (!oldValue || !newValue) return [];

    const changes: Array<{ field: string; oldVal: any; newVal: any }> = [];

    const keys = new Set([
      ...Object.keys(oldValue),
      ...Object.keys(newValue),
    ]);

    keys.forEach((key) => {
      const oldVal = oldValue[key];
      const newVal = newValue[key];

      if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
        changes.push({ field: key, oldVal, newVal });
      }
    });

    return changes;
  }

  /**
   * Map tên field kỹ thuật → ngôn ngữ người dùng
   */
  mapFieldName(field: string): string {
    const map: Record<string, string> = {
      name: 'Tên',
      category: 'Danh mục',
      sku: 'Mã sản phẩm',
      owner: 'Người quản lý',
      status: 'Trạng thái',
      price: 'Giá',
      quantity: 'Số lượng',
      description: 'Mô tả',
    };

    return map[field] || field;
  }

  /**
   * Format giá trị để NGƯỜI DÙNG THƯỜNG đọc được
   */
  formatSimpleValue(value: any): string {
    if (value === null || value === undefined) return '—';

    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }

    if (typeof value === 'object') {
      if ('name' in value) return value.name;
      if ('email' in value) return value.email;
      if ('id' in value) return `ID ${value.id}`;
      return '[Đối tượng]';
    }

    return String(value);
  }

  /* ============================================================
   *  HIỂN THỊ CHUNG
   * ============================================================ */

  formatEntity(name: string): string {
    const map: Record<string, string> = {
      product: 'Sản phẩm',
      process_step: 'Quy trình',
      batch: 'Lô hàng',
      qrcode: 'Mã QR',
      supply_chain_step: 'Nhật ký hành trình',
      legal_entity: 'Pháp lý doanh nghiệp',
      audit_log: 'Hệ thống',
      user: 'Người dùng',
      auth: 'Đăng nhập',
    };

    return map[name] || name;
  }

  getActionClass(action: string): string {
    switch (action) {
      case 'CREATE':
        return 'badge-create';
      case 'UPDATE':
      case 'UPDATE_IMAGE':
        return 'badge-update';
      case 'DELETE':
        return 'badge-delete';
      case 'RESTORE':
        return 'badge-restore';
      default:
        return 'badge-default';
    }
  }

  getActionText(action: string): string {
    switch (action) {
      case 'CREATE':
        return 'Tạo mới';
      case 'UPDATE':
        return 'Cập nhật';
      case 'UPDATE_IMAGE':
        return 'Đổi ảnh';
      case 'DELETE':
        return 'Xóa';
      case 'RESTORE':
        return 'Khôi phục';
      default:
        return action;
    }
  }
}
