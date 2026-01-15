import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupplyChainRoutingModule } from './supply-chain-routing.module';

@NgModule({
  imports: [
    CommonModule,
    SupplyChainRoutingModule, // 🔥 DÒNG QUYẾT ĐỊNH
  ],
})
export class SupplyChainModule {}
