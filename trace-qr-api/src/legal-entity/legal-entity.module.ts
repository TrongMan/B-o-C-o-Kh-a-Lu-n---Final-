import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LegalEntity } from './legal-entity.entity';
import { LegalEntityService } from './legal-entity.service';
import { LegalEntityController } from './legal-entity.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([LegalEntity]),
  ],
  providers: [LegalEntityService],
  controllers: [LegalEntityController],
  exports: [
    TypeOrmModule,        // 🔥 CỰC KỲ QUAN TRỌNG
    LegalEntityService,   // nếu module khác cần dùng service
  ],
})
export class LegalEntityModule {}