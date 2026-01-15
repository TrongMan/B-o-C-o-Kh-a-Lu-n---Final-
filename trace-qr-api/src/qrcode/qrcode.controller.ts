// src/qrcode/qrcode.controller.ts
import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Query,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiQuery,
  ApiParam,
  ApiBody,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { QrcodeService } from './qrcode.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../entities/user.entity';

@ApiTags('qrcode')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('qrcode')
export class QrcodeController {
  constructor(private readonly svc: QrcodeService) {}

  // ======================================================
  // GET /qrcode
  // ======================================================
  @ApiOperation({ summary: 'Danh sách QR code' })
  @ApiOkResponse({ description: 'OK' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'q', required: false, type: String })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  @ApiQuery({
    name: 'productId',
    required: false,
    type: Number,
    description: 'Filter theo product (qua batch)',
  })
  @ApiQuery({ name: 'batchId', required: false, type: Number })
  @Get()
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('q') q?: string,
    @Query('includeDeleted') includeDeleted?: string,
    @Query('productId') productId?: string,
    @Query('batchId') batchId?: string,
  ) {
    return this.svc.findAllPaged({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      q,
      includeDeleted: includeDeleted === 'true',
      productId: productId ? Number(productId) : undefined,
      batchId: batchId ? Number(batchId) : undefined,
    });
  }

  // ======================================================
  // POST /qrcode
  // ======================================================
  @Roles('admin', 'staff')
  @ApiOperation({ summary: 'Tạo QR cho lô hàng (batch)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        batchId: { type: 'number', example: 5 },
        quantity: { type: 'number', example: 1, default: 1 },
      },
      required: ['batchId'],
    },
  })
  @ApiCreatedResponse({ description: 'Created' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Post()
  create(
    @Body() body: { batchId: number; quantity?: number },
    @CurrentUser() user: User,
  ) {
    return this.svc.create(body.batchId, body.quantity ?? 1, user.id);
  }

  // ======================================================
  // GET /qrcode/by-code/:code
  // ======================================================
  @ApiOperation({ summary: 'Chi tiết QR theo code' })
  @ApiOkResponse({ description: 'OK' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'code', type: String })
  @Get('by-code/:code')
  getByCode(@Param('code') code: string) {
    return this.svc.findByCode(code);
  }

  // ======================================================
  // GET /qrcode/:id
  // ======================================================
  @ApiOperation({ summary: 'Chi tiết QR theo id' })
  @ApiOkResponse({ description: 'OK' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findOne(id);
  }

  // ======================================================
  // DELETE /qrcode/:id
  // ======================================================
  @Roles('admin')
  @ApiOperation({ summary: 'Xoá mềm QR' })
  @ApiOkResponse({ description: 'Deleted' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.svc.remove(id);
  }

  // ======================================================
  // PATCH /qrcode/:id/restore
  // ======================================================
  @Roles('admin')
  @ApiOperation({ summary: 'Khôi phục QR đã xoá mềm' })
  @ApiOkResponse({ description: 'Restored' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.svc.restore(id);
  }

  // ======================================================
  // PATCH /qrcode/:id/disable
  // ======================================================
  @Patch(':id/disable')
  disable(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.svc.disable(id, user.id);
  }

  // ======================================================
  // PATCH /qrcode/:id/enable
  // ======================================================
  @Patch(':id/enable')
  enable(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.svc.enable(id, user.id);
  }
}
