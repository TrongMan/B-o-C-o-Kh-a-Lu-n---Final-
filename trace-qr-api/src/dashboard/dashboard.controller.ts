import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 5 })
  getDashboardSummary(@Query('limit') limit?: string) {
    const take = Math.min(Math.max(Number(limit) || 5, 1), 20);
    return this.dashboardService.getDashboardSummary(take);
  }
}
