import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-supply-chain-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
  ],
  templateUrl: './supply-chain-form.component.html',
  styleUrls: ['./supply-chain-form.component.scss'],
})
export class SupplyChainFormComponent {
  batchId: number | null = null;

  step = {
    stepName: '',
    occurredAt: '',
    description: '',
    location: '',
    actorName: '',
  };

  loading = false;
  message = '';
  isError = false;

  constructor(private readonly http: HttpClient) {}

  submit(): void {
    if (!this.batchId || !this.step.stepName.trim()) {
      this.message = 'Batch ID và Tên bước là bắt buộc';
      this.isError = true;
      return;
    }

    this.loading = true;
    this.message = '';
    this.isError = false;

    this.http
  .post(`${environment.apiBase}/supply-chain/${this.batchId}`, {
    stepName: this.step.stepName,
    occurredAt: this.step.occurredAt, // ⭐
    location: this.step.location || null,
    actorName: this.step.actorName || null,
    description: this.step.description || null,
  })

      .subscribe({
        next: () => {
          this.message = '✅ Đã thêm bước vào timeline';
          this.isError = false;
          this.loading = false;

          this.step = {
            stepName: '',
            occurredAt: '',
            description: '',
            location: '',
            actorName: '',
          };
        },
        error: () => {
          this.message = '❌ Lỗi khi thêm timeline';
          this.isError = true;
          this.loading = false;
        },
      });
  }
}
