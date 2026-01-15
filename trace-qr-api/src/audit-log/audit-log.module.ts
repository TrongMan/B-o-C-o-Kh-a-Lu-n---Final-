import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogService } from './audit-log.service';
import { AuditLogController } from './audit-log.controller'; // [MỚI] Import Controller
import { AuditLog } from '../entities/audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  controllers: [AuditLogController], // [MỚI] Đăng ký Controller vào đây
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}


