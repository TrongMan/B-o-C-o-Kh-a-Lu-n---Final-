// src/app/modules/qrcodes/pages/qrcode-generate/qrcode-generate.component.ts
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

import {
  QRCodeService,
  QRCodeItem,
} from '../../../../core/services/qrcode.service';
import { ProductService } from '../../../../core/services/product.service';
import { BatchService } from '../../../../core/services/batch.service';

@Component({
  selector: 'app-qrcode-generate',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './qrcode-generate.component.html',
  styleUrls: ['./qrcode-generate.component.scss'],
})
export class QRCodeGenerateComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error: string | null = null;

  generated: QRCodeItem[] = [];

  products: any[] = [];
  batches: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private qrService: QRCodeService,
    private productService: ProductService,
    private batchService: BatchService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      productId: [null, Validators.required], // chỉ dùng để lọc batch
      batchId: [null, Validators.required],   // BẮT BUỘC khi sinh QR
      quantity: [1, [Validators.required, Validators.min(1)]],
    });

    this.loadProducts();

    // Khi đổi sản phẩm → load lại batch
    this.form.get('productId')?.valueChanges.subscribe((pid: number | null) => {
      this.batches = [];
      this.form.get('batchId')?.setValue(null);

      if (pid) {
        this.loadBatches(pid);
      }
    });
  }

  loadProducts(): void {
    this.productService.list().subscribe({
      next: (res: any) => (this.products = Array.isArray(res) ? res : res.items || []),
      error: () => (this.products = []),
    });
  }

  loadBatches(productId: number): void {
    this.batchService.list({ productId }).subscribe({
      next: (res: any) => {
        this.batches = Array.isArray(res) ? res : res.items || [];
      },
      error: () => (this.batches = []),
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;
    this.generated = [];

    const { batchId, quantity } = this.form.value;

    // ✅ CHỈ GỬI batchId + quantity
    this.qrService.create(batchId, quantity).subscribe({
      next: (res: QRCodeItem | QRCodeItem[]) => {
        this.generated = Array.isArray(res) ? res : [res];
        this.loading = false;
      },
      error: (err: any) => {
        this.loading = false;
        if (err?.status === 401 || err?.status === 403) {
          this.error = 'Phiên đăng nhập hết hạn hoặc không có quyền.';
        } else {
          this.error = 'Sinh QR code thất bại.';
        }
      },
    });
  }

  back(): void {
    this.router.navigate(['/dashboard/qrcodes']);
  }
}
