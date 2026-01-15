import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SupplyChainService } from './supply-chain.service';
import { CreateSupplyChainStepDto } from './dto/create-step.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('supply-chain (Timeline)')
@Controller('supply-chain')
export class SupplyChainController {
  constructor(private readonly service: SupplyChainService) {}

  @Post(':batchId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'staff')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Thêm bước mới vào hành trình lô hàng (Admin/Staff)' })
  addStep(
    @Param('batchId', ParseIntPipe) batchId: number,
    @Body() dto: CreateSupplyChainStepDto,
  ) {
    return this.service.addStep(batchId, dto);
  }

  @Get(':batchId')
  @ApiOperation({ summary: 'Xem Timeline hành trình (Public - Ai cũng xem được)' })
  getTimeline(@Param('batchId', ParseIntPipe) batchId: number) {
    return this.service.getTimeline(batchId);
  }
}