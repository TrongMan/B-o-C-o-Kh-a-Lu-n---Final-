import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupplyChainService } from './supply-chain.service';
import { SupplyChainController } from './supply-chain.controller';
import { SupplyChainStep } from './entities/supply-chain-step.entity';
import { Batch } from '../entities/batch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SupplyChainStep, Batch])],
  controllers: [SupplyChainController],
  providers: [SupplyChainService],
  exports: [SupplyChainService],
})
export class SupplyChainModule {}