import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ProcessStepRoutingModule } from './process-step-routing.module';
// [ĐÃ SỬA TÊN]: Khớp với file Ngài đã tạo
import { ProcessStepEditComponent } from './pages/process-step-edit/process-step-edit.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    ProcessStepRoutingModule,
    ProcessStepEditComponent // Import Standalone Component
  ]
})
export class ProcessStepModule { }