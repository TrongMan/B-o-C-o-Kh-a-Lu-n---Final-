import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Query,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { ProductService } from './product.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { MinioService } from '../minio/minio.service';

type Me = { id: number; email: string; role: 'admin' | 'staff' | 'user' };

@ApiTags('product')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('product')
export class ProductController {
  constructor(
    private readonly svc: ProductService,
    private readonly minio: MinioService,
  ) {}

  // ======================================================
  // GET /product
  // ======================================================
  @ApiOperation({ summary: 'Danh sách sản phẩm (paging + search)' })
  @ApiOkResponse({ description: 'OK' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'q', required: false, type: String })
  @ApiQuery({ name: 'sort', required: false, type: String })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  @Get()
  findAll(
    @Query() query: PaginationDto & { q?: string },
    @Query('includeDeleted') includeDeleted?: string,
  ) {
    const withDeleted = includeDeleted === 'true';

    return this.svc.findAllPaged(
      {
        page: query.page,
        limit: query.limit,
        search: query.search ?? query.q,
        sort: query.sort,
      },
      withDeleted,
    );
  }

  // ======================================================
  // GET /product/:id
  // ======================================================
  @ApiOperation({ summary: 'Chi tiết sản phẩm' })
  @ApiOkResponse({ description: 'OK' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findOne(id);
  }

  // ======================================================
  // POST /product
  // ======================================================
  @ApiOperation({ summary: 'Tạo sản phẩm' })
  @ApiCreatedResponse({ description: 'Created' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Roles('admin', 'staff')
  @ApiBody({ type: CreateProductDto })
  @Post()
  create(
    @Body() dto: CreateProductDto,
    @CurrentUser() me: Me,
  ) {
    return this.svc.create(dto, me.id);
  }

  // ======================================================
  // PATCH /product/:id
  // ======================================================
  @ApiOperation({ summary: 'Cập nhật sản phẩm' })
  @ApiOkResponse({ description: 'Updated' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Roles('admin', 'staff')
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateProductDto })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @CurrentUser() me: Me,
  ) {
    return this.svc.update(id, dto, me.id);
  }

  // ======================================================
  // DELETE /product/:id (SOFT DELETE)
  // ======================================================
  @ApiOperation({ summary: 'Xoá mềm sản phẩm' })
  @ApiOkResponse({ description: 'Deleted' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Roles('admin')
  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() me: Me,
  ) {
    return this.svc.remove(id, me.id);
  }

  // ======================================================
  // PATCH /product/:id/restore
  // ======================================================
  @ApiOperation({ summary: 'Khôi phục sản phẩm đã xoá mềm' })
  @ApiOkResponse({ description: 'Restored' })
  @ApiNotFoundResponse({ description: 'Not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Roles('admin')
  @ApiParam({ name: 'id', type: Number })
  @Patch(':id/restore')
  restore(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() me: Me,
  ) {
    return this.svc.restore(id, me.id);
  }

  // ======================================================
  // POST /product/:id/image
  // ======================================================
  @ApiOperation({ summary: 'Upload ảnh sản phẩm' })
  @ApiOkResponse({ description: 'Uploaded' })
  @ApiBadRequestResponse({ description: 'File không hợp lệ' })
  @ApiNotFoundResponse({ description: 'Product not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Roles('admin', 'staff')
  @ApiParam({ name: 'id', type: Number })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @Post(':id/image')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: any,
    @CurrentUser() me: Me,
  ) {
    if (!file) {
      throw new BadRequestException('File không hợp lệ');
    }

    const uploadResult = await this.minio.uploadFile(file, 'products');
    const updated = await this.svc.updateImage(id, uploadResult.url, me.id);

    return {
      success: true,
      imageUrl: uploadResult.url,
      data: updated,
    };
  }

  // ======================================================
  // PATCH /product/:id/legal-entity
  // ======================================================
  @ApiOperation({ summary: 'Gán pháp lý cho sản phẩm' })
  @ApiOkResponse({ description: 'Gán thành công' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Roles('admin', 'staff')
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        legalEntityId: { type: 'number' },
      },
      required: ['legalEntityId'],
    },
  })
  @Patch(':id/legal-entity')
  setLegalEntity(
    @Param('id', ParseIntPipe) id: number,
    @Body('legalEntityId', ParseIntPipe) legalEntityId: number,
    @CurrentUser() me: Me,
  ) {
    return this.svc.setLegalEntity(id, legalEntityId, me.id);
  }
}
