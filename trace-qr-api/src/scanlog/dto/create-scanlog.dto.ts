import { IsInt, IsOptional, IsString, IsIP } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateScanLogDto {
  @ApiProperty({
    example: 12,
    description: 'ID của mã QR đã được quét',
  })
  @IsInt()
  @Type(() => Number)
  qrcodeId: number;

  @ApiProperty({
    example: 'TP. Hồ Chí Minh',
    description: 'Vị trí quét mã',
    required: false,
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({
    example: 'iPhone 15 / Chrome 120',
    description: 'Thiết bị hoặc trình duyệt quét',
    required: false,
  })
  @IsOptional()
  @IsString()
  device?: string;

  @ApiProperty({
    example: '192.168.0.12',
    description: 'Địa chỉ IP người quét',
    required: false,
  })
  @IsOptional()
  @IsIP()
  ip?: string;

  @ApiProperty({
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    description: 'User-Agent',
    required: false,
  })
  @IsOptional()
  @IsString()
  userAgent?: string;
}
