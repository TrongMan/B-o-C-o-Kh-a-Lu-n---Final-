import { IsNotEmpty, IsInt, IsISO8601, IsString, IsOptional, Min } from 'class-validator';
import { ApiProperty,ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBatchDto {
  @ApiProperty({
    example: 1,
    description: 'ID của sản phẩm thuộc lô này',
  })
  @IsInt()
  productId: number;

  @ApiProperty({
    example: 'BATCH-001',
    description: 'Mã lô sản xuất duy nhất',
  })
  @IsString()
  @IsNotEmpty()
  batchCode: string;

  @ApiProperty({
    example: '2025-11-07',
    description: 'Ngày sản xuất (định dạng ISO: YYYY-MM-DD)',
  })
  @IsISO8601()
  productionDate: string;

  @ApiProperty({
    example: '2026-11-07',
    description: 'Ngày hết hạn (định dạng ISO: YYYY-MM-DD)',
  })
  @IsISO8601()
  expiryDate: string;
  
  @ApiPropertyOptional({
    example: 1000,
    description: 'Số lượng tem/mã QR phát hành cho lô này',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  quantity?: number;

  @ApiPropertyOptional({
    example: 'Mã QR',
    description: 'Đơn vị tính (Mã QR, Tem, Cái...)',
  })
  @IsOptional()
  @IsString()
  unit?: string;

  
}

