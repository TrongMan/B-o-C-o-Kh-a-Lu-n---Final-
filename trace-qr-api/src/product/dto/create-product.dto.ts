import { IsInt, IsOptional, IsString, Length, Matches, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @ApiProperty({ example: 'Táo', description: 'Tên sản phẩm' })
  @IsString()
  @Length(1, 100)
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'TST-001', description: 'Mã SKU duy nhất' })
  @IsString()
  @Length(1, 50)
  @Matches(/^[A-Za-z0-9\-_\.]+$/, { message: 'sku chỉ chứa a-z, 0-9, -, _ , .' })
  @IsNotEmpty()
  sku: string;

  @ApiPropertyOptional({ example: 'Táo Fuji tươi', description: 'Mô tả' })
  @IsOptional()
  @IsString()
  description?: string;
  
  @ApiPropertyOptional({ example: 'VietGAP', description: 'Chứng nhận (Tên)' })
  @IsOptional()
  @IsString()
  certification?: string;

  @ApiPropertyOptional({ example: 'Rửa sạch...', description: 'Hướng dẫn sử dụng' })
  @IsOptional()
  @IsString()
  usage?: string;

  @ApiPropertyOptional({ example: '100% Tự nhiên', description: 'Thành phần' })
  @IsOptional()
  @IsString()
  ingredients?: string;

  @ApiPropertyOptional({ example: 'Nông trại A', description: 'Nhà sản xuất' })
  @IsOptional()
  @IsString()
  producer?: string;

  @ApiPropertyOptional({ example: 'Trái cây', description: 'Loại sản phẩm' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 'Đang kinh doanh', description: 'Trạng thái' })
  @IsOptional()
  @IsString()
  productStatus?: string;

  // [ALABAS NOTE]: Bổ sung 4 trường mới cho chức năng Pháp lý & UX
  @ApiPropertyOptional({ example: 'Cục An Toàn Thực Phẩm', description: 'Đơn vị cấp chứng nhận' })
  @IsOptional()
  @IsString()
  certificationIssuer?: string;

  @ApiPropertyOptional({ example: '["url1.jpg", "url2.jpg"]', description: 'Ảnh chứng nhận (JSON hoặc URL)' })
  @IsOptional()
  @IsString()
  certificateImages?: string;

  @ApiPropertyOptional({ example: '0123456789', description: 'Mã số thuế' })
  @IsOptional()
  @IsString()
  taxCode?: string;

  @ApiPropertyOptional({ example: '<p>Quét mã tem...</p>', description: 'Hướng dẫn phân biệt thật giả' })
  @IsOptional()
  @IsString()
  fakeRealGuide?: string;
  // -----------------------------------------------------

  @ApiPropertyOptional({ example: 1, description: 'ID chủ sở hữu (User.id)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ownerId?: number;
}