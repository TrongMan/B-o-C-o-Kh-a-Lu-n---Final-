import {
  Controller,
  Get,
  Param,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { Request } from 'express';

import { PublicService } from './public.service';

@ApiTags('public')
@Controller('public')
export class PublicController {
  constructor(private readonly service: PublicService) {}

  @Get('trace/:code')
  @ApiOperation({ summary: 'Trace QR code (public)' })
  @ApiParam({ name: 'code', type: String })
  traceByCode(
    @Param('code') code: string,
    @Req() req: Request,
  ) {
    return this.service.traceByCode(code, {
      ip: req.ip,
      userAgent: req.headers['user-agent'] as string | undefined,
    });
  }
}
