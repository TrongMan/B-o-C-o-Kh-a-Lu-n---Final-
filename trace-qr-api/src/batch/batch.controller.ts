import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, ParseIntPipe, UseGuards,
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiParam, ApiQuery, ApiBody,
  ApiOperation, ApiOkResponse, ApiCreatedResponse,
  ApiBadRequestResponse, ApiUnauthorizedResponse, ApiNotFoundResponse,
} from '@nestjs/swagger';
import { BatchService } from './batch.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';

@ApiTags('batch')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('batch')
export class BatchController {
  constructor(private readonly batchService: BatchService) {}

  @Post()
  @Roles('admin','staff')
  @ApiOperation({ summary: 'Tạo batch' })
  @ApiBody({ type: CreateBatchDto })
  @ApiCreatedResponse({ description: 'Created' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  create(@Body() dto: CreateBatchDto, @CurrentUser() me: any) {
    return this.batchService.create(dto, me.id);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách batch' })
  @ApiOkResponse({ description: 'OK' })
  @ApiQuery({ name: 'page', required: false, example: 1, type: Number })
  @ApiQuery({ name: 'limit', required: false, example: 10, type: Number })
  @ApiQuery({ name: 'productId', required: false, example: 1, type: Number })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  @ApiQuery({ name: 'q', required: false, type: String })
  @ApiQuery({ name: 'sort', required: false, type: String })
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('productId') productId?: string,
    @Query('includeDeleted') includeDeleted?: string,
    @Query('q') q?: string,
    @Query('sort') sort?: string,
  ) {
    return this.batchService.findAll(
      +page,
      +limit,
      productId ? +productId : undefined,
      includeDeleted === 'true',
      q,
      sort,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết batch' })
  @ApiOkResponse({ description: 'OK' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.batchService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin','staff')
  @ApiOperation({ summary: 'Cập nhật batch' })
  @ApiOkResponse({ description: 'Updated' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateBatchDto })
  update(
  @Param('id', ParseIntPipe) id: number,
  @Body() dto: UpdateBatchDto,
  @CurrentUser() me: any,
) {
  return this.batchService.update(id, dto, me.id);
}


  @Delete(':id')
@Roles('admin')
@ApiOperation({ summary: 'Xoá mềm batch' })
@ApiOkResponse({ description: 'Deleted' })
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
@ApiNotFoundResponse({ description: 'Not found' })
@ApiParam({ name: 'id', type: Number })
@Delete(':id')
@Roles('admin')
remove(
  @Param('id', ParseIntPipe) id: number,
  @CurrentUser() me: any,
) {
  return this.batchService.remove(id, me.id);
}


  @Patch(':id/restore')
  @Roles('admin')
  @ApiOperation({ summary: 'Khôi phục batch đã xoá mềm' })
  @ApiOkResponse({ description: 'Restored' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.batchService.restore(id);
  }
}
