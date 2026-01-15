import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuditLogListComponent } from '../../modules/audit-log/pages/audit-log-list/audit-log-list.component';
import { AuthGuard } from '../../core/guards/auth.guard';

@NgModule({
  imports: [
    CommonModule,
    AuditLogListComponent, // Standalone Component
    RouterModule.forChild([
      { path: '', component: AuditLogListComponent, canActivate: [AuthGuard] }
    ])
  ]
})
export class AuditLogModule { }