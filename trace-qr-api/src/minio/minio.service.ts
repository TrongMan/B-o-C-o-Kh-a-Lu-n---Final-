import { Injectable } from '@nestjs/common';
import * as Minio from 'minio'; // Sửa import cho đúng chuẩn thư viện minio mới
import * as path from 'path';

@Injectable()
export class MinioService {
  private client: Minio.Client;
  private bucket = process.env.MINIO_BUCKET || 'traceqr';
  private publicUrl = process.env.MINIO_PUBLIC_URL || 'http://localhost:9000';

  constructor() {
    this.client = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: Number(process.env.MINIO_PORT) || 9000,
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY || 'minio',
      secretKey: process.env.MINIO_SECRET_KEY || 'minio123',
    });
  }

  async uploadFile(file: any, folder = 'products') {
    // [ĐÃ SỬA]: Xóa dấu { thừa ở dòng này
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    const timestamp = Date.now();
    const objectName = `${folder}/${base}-${timestamp}${ext}`;

    await this.client.putObject(
      this.bucket,
      objectName,
      file.buffer,
      file.size,
      { 'Content-Type': file.mimetype },
    );

    // Tạo đường dẫn public để Frontend truy cập
    // Lưu ý: Nếu bucket để private thì cần dùng presignedUrl, còn public thì dùng link này ok
    const url = `${this.publicUrl}/${this.bucket}/${objectName}`;
    return { objectName, url };
  }
}