import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';
import { AuditAction } from './audit-action.enum'; // Giữ nguyên enum để gợi ý code cho dễ

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async logChange(
    tableName: string, // [ALABAS FIX]: Đổi tên tham số cho khớp ý nghĩa (trước là entityName)
    recordId: number,  // [ALABAS FIX]: Bắt buộc có ID (không được null)
    action: AuditAction,
    oldValue: any | null,
    newValue: any | null,
    userId?: number | null,
  ): Promise<void> {
    
    // 1. Kiểm tra an toàn: Nếu không có recordId thì không lưu được
    if (recordId === undefined || recordId === null) {
       console.warn(`[AuditLog] Bỏ qua log vì thiếu recordId cho bảng ${tableName}`);
       return;
    }

    // 2. Logic so sánh: Bỏ qua nếu dữ liệu không thay đổi (chỉ áp dụng cho UPDATE)
    if (
      action === AuditAction.UPDATE &&
      JSON.stringify(oldValue) === JSON.stringify(newValue)
    ) {
      return;
    }

    // 3. Tạo log mới (Mapping đúng với Entity và Database)
    const log = this.auditLogRepository.create({
      tableName: tableName,      // Mapping: tham số -> cột table_name
      recordId: recordId,        // Mapping: tham số -> cột record_id
      action: action.toString(), // Chuyển Enum thành String để lưu vào DB
      
      // [ALABAS UPDATE]: Không cần JSON.stringify vì cột DB là 'jsonb'
      oldValue: oldValue, 
      newValue: newValue, 
      
      changedBy: userId ?? null, // Mapping: userId -> cột changed_by
    });

    try {
        await this.auditLogRepository.save(log);
    } catch (error) {
        console.error('Lỗi khi lưu AuditLog:', error);
    }
  }

  // Hàm lấy lịch sử log (Cũng phải sửa lại tên cột trong QueryBuilder)
  async getLogs(
    tableName?: string, // Sửa entityName -> tableName
    recordId?: number,
    limit = 50,
  ): Promise<AuditLog[]> {
    const query = this.auditLogRepository
      .createQueryBuilder('log')
      .orderBy('log.changedAt', 'DESC') // [ALABAS FIX]: Sửa createdAt -> changedAt
      .take(limit);

    if (tableName) {
      query.andWhere('log.tableName = :tableName', { tableName }); // Sửa tên cột
    }

    if (recordId) {
      query.andWhere('log.recordId = :recordId', { recordId });
    }

    return query.getMany();
  }
}