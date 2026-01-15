import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiQuery,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ScanlogService } from './scanlog.service';
import { CreateScanLogDto } from './dto/create-scanlog.dto';
import { QRCode } from '../entities/qrcode.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('scanlog')
@Controller('scanlog')
export class ScanlogController {
  constructor(
    private readonly service: ScanlogService,

    @InjectRepository(QRCode)
    private readonly qrRepo: Repository<QRCode>,
  ) {}

  // ======================================================
  // GET /scanlog/by-qr/:qrId (ADMIN)
  // ======================================================
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @Get('by-qr/:qrId')
  @ApiOperation({ summary: 'Danh sách scan logs theo qrId' })
  @ApiOkResponse({ description: 'OK' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiParam({ name: 'qrId', type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  listByQr(
    @Param('qrId') qrId: string,
    @Query('limit') limit?: string,
  ) {
    const id = Number(qrId);
    if (!Number.isInteger(id)) {
      throw new BadRequestException('qrId must be an integer');
    }

    const lim = Math.min(Math.max(Number(limit) || 10, 1), 50);
    return this.service.listByQrId(id, lim);
  }

  // ======================================================
  // POST /scanlog (SERVER-SIDE – ADMIN / STAFF)
  // ======================================================
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'staff')
  @ApiBearerAuth('access-token')
  @Post()
  @ApiOperation({ summary: 'Tạo scan log (server-side)' })
  @ApiBody({ type: CreateScanLogDto })
  @ApiCreatedResponse({ description: 'Created' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  async create(@Body() dto: CreateScanLogDto) {
    if (!dto.qrcodeId) {
      throw new BadRequestException('qrcodeId is required');
    }

    const qr = await this.qrRepo.findOne({
      where: { id: dto.qrcodeId },
    });

    if (!qr) {
      throw new BadRequestException('QR not found');
    }

    return this.service.logScan(qr, {
      ip: dto.ip,
      userAgent: dto.userAgent,
      location: dto.location,
      device: dto.device,
    });
  }

  // ======================================================
  // POST /scanlog/by-code/:code (PUBLIC)
  // ======================================================
  @Throttle({ default: { limit: 60, ttl: 60 } })
  @Post('by-code/:code')
  @ApiOperation({ summary: 'Ghi scan log theo QR code (public)' })
  @ApiParam({ name: 'code', type: String })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        location: { type: 'string', example: 'Hanoi' },
        ip: { type: 'string', example: '203.113.0.1' },
        userAgent: { type: 'string', example: 'Mozilla/5.0' },
        device: { type: 'string', example: 'iPhone 14' },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Created' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  async createByCode(
    @Param('code') code: string,
    @Body()
    body: {
      location?: string;
      ip?: string;
      userAgent?: string;
      device?: string;
    },
  ) {
    const qr = await this.qrRepo.findOne({ where: { code } });
    if (!qr) {
      throw new BadRequestException('QR not found');
    }

    return this.service.logScan(qr, {
      ip: body.ip,
      userAgent: body.userAgent,
      location: body.location,
      device: body.device,
    });
  }

  // ======================================================
  // GET /scanlog/dashboard/summary
  // ======================================================
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @Get('dashboard/summary')
  @ApiOperation({
    summary: 'Snapshot dashboard: lượt truy xuất hôm nay + hoạt động gần đây',
  })
  @ApiOkResponse({ description: 'OK' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 5 })
  getDashboardSummary(@Query('limit') limit?: string) {
    const lim = Math.min(Math.max(Number(limit) || 5, 1), 20);
    return this.service.getDashboardSummary(lim);
  }
}
