// src/supply-chain/dto/create-step.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsObject,
  IsDateString,
} from 'class-validator';

export class CreateSupplyChainStepDto {
  @ApiProperty({
    example: 'Đóng gói',
    description: 'Tên bước sản xuất',
  })
  @IsString()
  @IsNotEmpty()
  stepName: string;

  @ApiProperty({
    example: '2026-01-10T08:30:00.000Z',
    description: 'Thời điểm thực tế xảy ra bước này',
  })
  @IsDateString()
  occurredAt: string; // ISO string từ FE

  @ApiProperty({ example: 'Kho Long An', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ example: 'Nguyễn Văn A', required: false })
  @IsOptional()
  @IsString()
  actorName?: string;

  @ApiProperty({ example: 'Đóng gói thành phẩm', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: { vehicleNumber: '59C-12345' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
