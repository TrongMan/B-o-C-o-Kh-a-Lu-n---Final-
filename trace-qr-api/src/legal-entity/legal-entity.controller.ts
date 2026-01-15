import {
  Controller,
  Get,
  Post,
  Body,
  HttpStatus,
  HttpCode,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LegalEntityService } from './legal-entity.service';
import { CreateLegalEntityDto } from './dto/create-legal-entity.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Legal Entities')
@ApiBearerAuth('access-token')
@Controller('legal-entities')
export class LegalEntityController {
  constructor(private readonly service: LegalEntityService) {}

  @ApiOperation({ summary: 'Get all legal entities' })
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'Create legal entity' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateLegalEntityDto) {
    return this.service.create(dto);
  }
}
