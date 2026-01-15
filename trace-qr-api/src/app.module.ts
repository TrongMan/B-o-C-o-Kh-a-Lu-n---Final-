import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

// Entities (Bổ sung đầy đủ để DB tạo bảng)
import { User } from './entities/user.entity';
import { Product } from './entities/product.entity';
import { QRCode } from './entities/qrcode.entity';
import { ScanLog } from './entities/scanlog.entity';
import { Batch } from './entities/batch.entity';
import { ProcessStep } from './entities/process-step.entity'; // [MỚI]
import { AuditLog } from './entities/audit-log.entity';       // [MỚI]

// Feature modules
import { UserModule } from './user/user.module';
import { ProductModule } from './product/product.module';
import { QrcodeModule } from './qrcode/qrcode.module';
import { ScanlogModule } from './scanlog/scanlog.module';
import { PublicModule } from './public/public.module';
import { BatchModule } from './batch/batch.module';
import { ProcessStepModule } from './process-step/process-step.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './auth/roles.guard';
import { HealthModule } from './health/health.module';
import { RedisModule } from './redis/redis.module';
import { ReportsModule } from './reports/reports.module';
import { MinioModule } from './minio/minio.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { LegalEntityModule } from './legal-entity/legal-entity.module';
import { ProductCertificationModule } from './product-certification/product-certification.module';
import { SupplyChainModule } from './supply-chain/supply-chain.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    // Rate limit
    ThrottlerModule.forRoot([{ name: 'public', ttl: 60, limit: 30 }]),

    ConfigModule.forRoot({ isGlobal: true }),
    
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL, // Đảm bảo .env có dòng DATABASE_URL=...
      // [QUAN TRỌNG]: Liệt kê đủ entity để tránh lỗi thiếu bảng
      entities: [User, Product, QRCode, ScanLog, Batch, ProcessStep, AuditLog],
      synchronize: true, // Auto update schema
      autoLoadEntities: true,
      logging: false,
    }),



    // Đăng ký các Module
    MinioModule, // [QUAN TRỌNG]: Module này phải là @Global() ở bên trong nó
    AuthModule,
    UserModule,
    ProductModule,
    QrcodeModule,
    ScanlogModule,
    PublicModule,
    BatchModule,
    ProcessStepModule,
    HealthModule,
    RedisModule,
    AuditLogModule,
    ReportsModule,
    LegalEntityModule,
    ProductCertificationModule,
    SupplyChainModule,
    DashboardModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}