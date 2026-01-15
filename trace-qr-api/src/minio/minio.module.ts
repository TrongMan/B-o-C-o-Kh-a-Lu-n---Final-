import { Module, Global } from '@nestjs/common';
import { MinioService } from './minio.service';

@Global() // [BẮT BUỘC]: Để dùng được mọi nơi
@Module({
  providers: [MinioService],
  exports: [MinioService], // [BẮT BUỘC]: Để ProductModule nhìn thấy
})
export class MinioModule {}