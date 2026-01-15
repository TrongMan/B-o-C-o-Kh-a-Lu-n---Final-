import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ================= PRODUCT DTO =================
export class TraceProductDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  sku: string | null;

  @ApiProperty({
    required: false,
    description: 'Đường dẫn ảnh sản phẩm (nếu có)',
    example: 'http://localhost:9000/product-images/tao-fuji-5.png',
  })
  imageUrl: string | null;

  @ApiProperty({
    required: false,
    description: 'Mô tả chi tiết của sản phẩm',
    example: 'Táo Fuji nhập khẩu, giòn, ngọt, xuất xứ Nhật Bản.',
  })
  description?: string | null;

  // --- [ALABAS UPDATE] ---
  @ApiProperty({
    required: false,
    description: 'Chứng nhận chất lượng (VietGAP, GlobalGAP...)',
    example: 'Đạt chuẩn VietGAP 2025',
  })
  certification?: string | null;

  @ApiProperty({
    required: false,
    description: 'Hướng dẫn sử dụng & bảo quản',
    example: 'Rửa sạch, bảo quản lạnh 5-10 độ C',
  })
  usage?: string | null;

  @ApiProperty({
    required: false,
    description: 'Thành phần nguyên liệu',
    example: '100% Táo tự nhiên',
  })
  ingredients?: string | null;

  @ApiProperty({ required: false })
  @Expose()
  producer?: string;

  @ApiProperty({ required: false })
  @Expose()
  category?: string;

  @ApiProperty({ required: false })
  @Expose()
  productStatus?: string;
}

// ================= STEP DTO =================
export class TraceStepDto {
  @ApiProperty({ example: 1, description: 'ID của bước quy trình' })
  id: number;

  @ApiProperty({ example: 1, description: 'Thứ tự của bước trong quy trình' })
  order: number;

  @ApiProperty({ example: 'Đóng gói', description: 'Tên bước quy trình' })
  stepName: string;

  @ApiProperty({
    example: 'Đóng gói tại nhà máy Bà Rịa',
    required: false,
    description: 'Mô tả chi tiết bước quy trình',
  })
  description?: string | null;

  @ApiProperty({
    example: '2025-11-07T07:00:00Z',
    required: false,
    description: 'Thời điểm bắt đầu bước',
  })
  startedAt?: string | null;

  @ApiProperty({
    example: '2025-11-07T09:30:00Z',
    required: false,
    description: 'Thời điểm kết thúc bước',
  })
  finishedAt?: string | null;

  // --------- [TIMELINE / SUPPLY CHAIN] ---------

  @ApiProperty({
    example: 'FARM',
    description: 'Loại công đoạn trong chuỗi cung ứng',
    enum: [
      'FARM',
      'PROCESSING',
      'PACKING',
      'TRANSPORT',
      'DISTRIBUTION',
      'RETAIL',
      'OTHER',
    ],
  })
  stageType?: string;

  @ApiProperty({
    example: '10.762622,106.660172',
    required: false,
    description: 'Tọa độ địa lý (lat,lng)',
  })
  locationCoordinates?: string | null;

  @ApiProperty({
    example: 'Xe tải 51C-12345',
    required: false,
    description: 'Thông tin vận chuyển',
  })
  transportInfo?: string | null;

  @ApiProperty({
    example: 'Nguyễn Văn A',
    required: false,
    description: 'Người phụ trách công đoạn',
  })
  responsiblePerson?: string | null;

  @ApiProperty({
    example: true,
    description: 'Có phải bước hiện tại trong hành trình không',
  })
  isCurrent?: boolean;
}

// ================= BATCH DTO =================
export class TraceBatchDto {
  @ApiProperty({ example: 1, description: 'ID của lô sản xuất' })
  id: number;

  @ApiProperty({ example: 'BATCH-001', description: 'Mã lô sản xuất' })
  batchCode: string;

  @ApiProperty({
    example: '2025-10-31',
    required: false,
    description: 'Ngày sản xuất (YYYY-MM-DD)',
  })
  productionDate: string | null;

  @ApiProperty({
    example: '2026-10-31',
    required: false,
    description: 'Hạn sử dụng (YYYY-MM-DD)',
  })
  expiryDate: string | null;

  @ApiProperty({
    required: false,
    description: 'Số lượng sản phẩm trong lô',
    example: 1000,
  })
  quantity?: number;

  @ApiProperty({
    required: false,
    description: 'Đơn vị tính (Kg, Hộp, Tấn...)',
    example: 'Kg',
  })
  unit?: string;

  @ApiProperty({
    description: 'Danh sách các bước trong quy trình sản xuất',
    type: [TraceStepDto],
  })
  steps: TraceStepDto[];
}

// ================= TRACE RESPONSE =================
export class TraceResponseDto {
  @ApiProperty({
    example: 'QR123456',
    description: 'Mã QR được truy xuất',
  })
  code: string;

  @ApiProperty({
    required: false,
    example: 'ROI-544',
    description: 'Mã lô sản xuất tương ứng với QR đang quét',
  })
  @Expose()
  activeBatchCode?: string;

  @ApiProperty({
    description: 'Thông tin sản phẩm',
    type: () => TraceProductDto,
  })
  product: TraceProductDto;

  @ApiProperty({
    description: 'Danh sách các lô sản xuất',
    type: [TraceBatchDto],
  })
  batches: TraceBatchDto[];

  @ApiProperty({
    description: 'Danh sách các lượt quét QR',
    example: [
      {
        at: '2025-11-07T09:00:00Z',
        ip: '192.168.1.10',
        ua: 'Chrome/120',
      },
    ],
  })
  scanLogs: Array<{
    at: string | null;
    ip?: string;
    ua?: string;
  }>;
}
