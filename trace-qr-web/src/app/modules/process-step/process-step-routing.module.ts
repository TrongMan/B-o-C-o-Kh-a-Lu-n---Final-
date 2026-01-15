import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
// [ĐÃ SỬA TÊN]: Import component đúng tên
import { ProcessStepEditComponent } from './pages/process-step-edit/process-step-edit.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: 'create',
    component: ProcessStepEditComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'edit/:id',
    component: ProcessStepEditComponent,
    canActivate: [AuthGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProcessStepRoutingModule { }