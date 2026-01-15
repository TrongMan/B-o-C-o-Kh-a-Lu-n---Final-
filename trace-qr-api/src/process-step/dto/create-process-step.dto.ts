import { IsInt, IsOptional, IsString, Min, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
// [ALABAS NOTE]: Đảm bảo đường dẫn import này đúng với cấu trúc thư mục của Ngài. 
// Thường là lùi ra 2 cấp (../../entities) hoặc 3 cấp tùy vị trí file DTO.
import { StageType } from '../../entities/process-step.entity'; 

export class CreateProcessStepDto {
  @ApiProperty({
    example: 1,
    description: 'ID của lô sản xuất mà bước này thuộc về',
  })
  @IsInt()
  batchId: number;

  @ApiProperty({
    example: 'Đóng gói',
    description: 'Tên của bước trong quy trình sản xuất',
  })
  @IsString()
  stepName: string;

  @ApiProperty({
    example: 1,
    description: 'Thứ tự của bước trong quy trình (mặc định = 1)',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  stepOrder?: number = 1;

  @ApiProperty({
    example: 'Đóng gói sản phẩm vào hộp và dán nhãn',
    description: 'Mô tả chi tiết của bước quy trình',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  // [ALABAS NOTE]: Bổ sung các trường mới cho Timeline
  @ApiPropertyOptional({ enum: StageType, description: 'Loại công đoạn (FARM, PACKING, TRANSPORT...)' })
  @IsOptional()
  @IsEnum(StageType)
  stageType?: StageType;

  @ApiPropertyOptional({ example: '10.762622, 106.660172', description: 'Tọa độ GPS' })
  @IsOptional()
  @IsString()
  locationCoordinates?: string;

  @ApiPropertyOptional({ example: 'Xe tải 29C-12345', description: 'Thông tin vận chuyển' })
  @IsOptional()
  @IsString()
  transportInfo?: string;

  @ApiPropertyOptional({ example: 'Nguyễn Văn A', description: 'Người phụ trách' })
  @IsOptional()
  @IsString()
  responsiblePerson?: string;
  // --------------------------------------------------

  @ApiProperty({
    example: '2025-11-07T08:00:00Z',
    description: 'Thời gian bắt đầu bước (ISO 8601)',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  startedAt?: string;

  @ApiProperty({
    example: '2025-11-07T10:30:00Z',
    description: 'Thời gian kết thúc bước (ISO 8601)',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  finishedAt?: string;

  @ApiProperty({
    example: { temperature: '25°C', humidity: '60%' },
    description: 'Dữ liệu bổ sung (tùy chọn) như nhiệt độ, độ ẩm...',
    required: false,
  })
  @IsOptional()
  meta?: any;
}