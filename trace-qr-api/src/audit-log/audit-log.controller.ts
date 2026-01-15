import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuditLogService } from './audit-log.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // Đảm bảo đúng đường dẫn Guard của Ngài
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('audit-logs')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('audit-logs')
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Roles('admin') // Chỉ Admin mới có quyền xem nhật ký hệ thống
  @Get()
  @ApiOperation({ summary: 'Xem lịch sử thay đổi dữ liệu (Audit Log)' })
  @ApiQuery({ name: 'entityName', required: false, description: 'Lọc theo bảng (vd: product, process_step)' })
  @ApiQuery({ name: 'recordId', required: false, description: 'ID của dòng dữ liệu' })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('entityName') entityName?: string,
    @Query('recordId') recordId?: number,
    @Query('limit') limit?: number,
  ) {
    // Gọi hàm getLogs mà chúng ta đã thêm vào Service ở bước trước
    return this.auditLogService.getLogs(entityName, recordId, limit || 50);
  }
}