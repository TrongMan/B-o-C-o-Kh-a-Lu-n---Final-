import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiParam, ApiBody, ApiOperation, ApiOkResponse, ApiCreatedResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiNotFoundResponse, ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ProcessStepService } from './process-step.service';
import { CreateProcessStepDto } from './dto/create-process-step.dto';
import { UpdateProcessStepDto } from './dto/update-process-step.dto';
import { QueryProcessStepDto } from './dto/query-process-step.dto';

@ApiTags('process-step')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('process-step')
export class ProcessStepController {
  constructor(private readonly svc: ProcessStepService) {}

  @ApiOperation({ summary: 'Danh sách process-step (Lọc theo lô hàng)' })
  @ApiOkResponse({ description: 'OK' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'q', required: false, type: String, description: 'Tìm theo tên bước' })
  @ApiQuery({ name: 'sort', required: false, type: String })
  @ApiQuery({ name: 'batchId', required: false, type: Number, description: 'Lọc các bước thuộc lô này' }) // [BỔ SUNG QUAN TRỌNG]
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  @Get()
  findAll(@Query() q: QueryProcessStepDto) {
    // [ALABAS FIX]: Map lại dữ liệu để khớp với Service
    return this.svc.findAll({
      page: q.page,
      limit: q.limit,
      q: q.q,
      sort: q.sort,
      batchId: q.batchId, // Đảm bảo DTO của Ngài có trường này, nếu chưa có hãy thêm vào Query DTO
      includeDeleted: q.includeDeleted ? 'true' : 'false', // Chuyển boolean sang string cho Service
    });
  }

  @ApiOperation({ summary: 'Chi tiết bước quy trình' })
  @ApiOkResponse({ description: 'OK' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findOne(id);
  }

  @Roles('admin', 'staff')
  @ApiOperation({ summary: 'Tạo bước quy trình (Có hỗ trợ Timeline & GPS)' })
  @ApiBody({ type: CreateProcessStepDto })
  @ApiCreatedResponse({ description: 'Created' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Post()
  create(@Body() dto: CreateProcessStepDto) {
    // Service đã tích hợp Audit Log bên trong
    return this.svc.create(dto);
  }

  @Roles('admin', 'staff')
  @ApiOperation({ summary: 'Cập nhật bước quy trình' })
  @ApiOkResponse({ description: 'Updated' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateProcessStepDto })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProcessStepDto) {
    // Service đã tích hợp Audit Log bên trong
    return this.svc.update(id, dto);
  }

  @Roles('admin')
  @ApiOperation({ summary: 'Xoá bước quy trình' })
  @ApiOkResponse({ description: 'Deleted' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.svc.remove(id);
  }

  @Roles('admin')
  @ApiOperation({ summary: 'Khôi phục step' })
  @ApiOkResponse({ description: 'Restored' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.svc.restore(id);
  }
}