import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import QRCode from 'qrcode';

import { AuthService } from '../../../core/services/auth.service';
import { Me } from '../../../core/models/auth.models';
import {
  TraceService,
  TraceResponse,
  TraceBatch,
} from '../../../core/services/trace.service';
import { HeaderComponent } from '../../../shared/layout/header/header.component';
import { Html5Qrcode } from 'html5-qrcode';


@Component({
  selector: 'app-trace-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HeaderComponent],
  templateUrl: './trace-page.component.html',
  styleUrls: ['./trace-page.component.scss'],
})
export class TracePageComponent implements OnInit, OnDestroy {
  f!: FormGroup;

  result: TraceResponse | null = null;
  loading = false;
  error = '';

  /** 🔥 QR render bằng <img> */
  qrDataUrl: string | null = null;

  // Batch & timeline
  activeBatchCode: string | null = null;
  currentBatch: TraceBatch | undefined;

  // Auth
  isLoggedIn = false;
  isPublic = false;
  me: Me | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly trace: TraceService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly auth: AuthService,
  ) {
    this.f = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
    });
  }

  // ======================================================
  // LIFECYCLE
  // ======================================================
  ngOnInit(): void {
    const rootSegment = this.route.snapshot.pathFromRoot[1];
    const rootPath = rootSegment?.routeConfig?.path;
    this.isPublic = rootPath === 'trace';

    this.isLoggedIn = this.auth.isLoggedIn();
    this.auth.me$.subscribe((me) => {
      this.me = me;
      this.isLoggedIn = !!me;
    });

    this.route.queryParamMap.subscribe((params) => {
      const code = params.get('code');
      const batch = params.get('batch');

      if (batch) this.activeBatchCode = batch;

      if (code && code.trim()) {
        const v = code.trim();
        this.f.patchValue({ code: v });
        this.runTrace(v);
      }
    });
  }

  ngOnDestroy(): void {
    // không còn scanner → không cần cleanup gì
  }

  // ======================================================
  // FORM SUBMIT
  // ======================================================
  submit(): void {
    if (this.f.invalid) return;
    this.runTrace(this.f.value.code.trim());
  }

  // ================= QR SCAN STATE =================
isScanning = false;
scanLoading = false;
scanError = '';
private qrScanner: any = null;

// ================= QR SCAN ACTION =================
toggleScan(): void {
  if (this.isScanning) {
    this.stopScan();
    return;
  }
  this.isScanning = true;
  this.scanLoading = true;
  setTimeout(() => this.startScan(), 0);
}

private async startScan(): Promise<void> {
  try {
    this.qrScanner = new Html5Qrcode('qr-preview');

    await this.qrScanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: 250 },
      (decoded: string) => {
        this.f.patchValue({ code: decoded });
        this.stopScan();
        this.runTrace(decoded);
      },
    );
  } catch (e) {
    console.error(e);
    this.scanError = 'Không thể khởi động camera.';
  } finally {
    this.scanLoading = false;
  }
}

private stopScan(): void {
  if (!this.qrScanner) {
    this.isScanning = false;
    return;
  }

  this.qrScanner
    .stop()
    .catch(() => {}) // 🔥 NUỐT LỖI
    .finally(() => {
      this.qrScanner?.clear();
      this.qrScanner = null;
      this.isScanning = false;
    });
}

private async generateQr(code: string): Promise<void> {
  this.qrDataUrl = await QRCode.toDataURL(code, {
    errorCorrectionLevel: 'H',
    width: 220,
  });
}


  // ======================================================
  // CORE TRACE LOGIC
  // ======================================================
  private runTrace(code: string): void {
    this.loading = true;
    this.error = '';
    this.result = null;
    this.currentBatch = undefined;
    this.qrDataUrl = null;

    // Ghi scan log (không block UI)
    this.trace.recordScan(code).subscribe({ error: () => {} });

    this.trace.traceByCode(code).subscribe({
      next: async (res) => {
        // Chuẩn hóa batch
        if (!res.batches || res.batches.length === 0) {
          res.batches = res.batch ? [res.batch] : [];
        }

        // Map scan history
        res.scans = (res.scanLogs || []).map((l: any) => ({
          createdAt: l.at,
          location: l.ip ? 'IP: ' + l.ip : 'Không rõ vị trí',
          device: l.ua ?? 'Thiết bị ẩn danh',
        }));

        this.result = res;
        this.loading = false;

        // 🔥 SINH QR DUY NHẤT 1 LẦN
        await this.generateQRCode(code);
        await this.generateQr(code);


        // Chọn batch
        const targetBatchCode =
          res.activeBatchCode ||
          this.activeBatchCode ||
          res.batches[0]?.batchCode;

        if (targetBatchCode) {
          this.selectBatch(targetBatchCode);
        }

        // Scroll
        setTimeout(() => {
          document
            .getElementById('trace-result-block')
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      },
      error: (err) => {
        this.loading = false;
        this.error =
          err.status === 404
            ? 'Mã QR không tồn tại hoặc chưa được kích hoạt.'
            : 'Có lỗi xảy ra khi truy xuất dữ liệu.';
      },
    });
  }

  // ======================================================
  // QR CODE (JS thuần – KHÔNG Angular lib)
  // ======================================================
  private async generateQRCode(value: string): Promise<void> {
    this.qrDataUrl = await QRCode.toDataURL(value, {
      width: 220,
      margin: 2,
    });
  }

  // ======================================================
  // CHỌN LÔ → LOAD TIMELINE
  // ======================================================
  selectBatch(batchCode: string): void {
    if (!this.result?.batches) return;

    const batch = this.result.batches.find(
      (b) => b.batchCode === batchCode,
    );
    if (!batch) return;

    this.activeBatchCode = batchCode;

    this.trace.getTimeline(batch.id).subscribe({
      next: (steps) => {
        this.currentBatch = {
          ...batch,
          steps: steps.map((s, index) => ({
            id: s.id ?? index + 1,
            order: index + 1,
            stepName: s.stepName,
            description: s.description,
            startedAt: s.occurredAt, // ⭐ ĐÚNG NGUỒN
            locationCoordinates: s.location,
            responsiblePerson: s.actorName,
            stageType: this.mapStageType(s.stepName),
          })),
        };
      },
    });
  }

  // ======================================================
  // HELPERS
  // ======================================================
  private mapStageType(
    name: string,
  ): 'FARM' | 'TRANSPORT' | 'PACKING' | 'OTHER' {
    const n = name.toLowerCase();
    if (n.includes('thu hoạch')) return 'FARM';
    if (n.includes('vận chuyển')) return 'TRANSPORT';
    if (n.includes('đóng gói')) return 'PACKING';
    return 'OTHER';
  }

  get productImageUrl(): string | null {
    return this.result?.product?.imageUrl || null;
  }

  formatOccurredAt(value: string): string {
  if (!value) return '';
  return new Date(value).toLocaleString('vi-VN');
}

}
