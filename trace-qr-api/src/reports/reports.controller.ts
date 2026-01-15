import { Controller, Get } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('reports')
@ApiBearerAuth('Authorization')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin') 
export class ReportsController { 
    constructor(private readonly svc: ReportsService) {}

    @Get('summary')
  summary() {
    return this.svc.summary();
  }
}

