import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/supply-chain-form/supply-chain-form.component')
        .then(m => m.SupplyChainFormComponent),
  },
  {
    path: 'create-step',
    loadComponent: () =>
      import('./pages/supply-chain-form/supply-chain-form.component')
        .then(m => m.SupplyChainFormComponent),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SupplyChainRoutingModule {}
