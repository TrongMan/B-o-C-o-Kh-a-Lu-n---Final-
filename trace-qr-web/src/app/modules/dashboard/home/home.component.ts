import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { Me } from '../../../core/models/auth.models';
import {
  DashboardService,
  DashboardSummary,
} from '../../../core/services/dashboard.service';

// Chart.js
import {
  Chart,
  ChartConfiguration,
  ChartOptions,
} from 'chart.js/auto';

/* =======================
   CUSTOM BAR PLUGIN
======================= */
const barExtrasPlugin: any = {
  id: 'barExtrasPlugin',
  beforeDatasetsDraw(chart: any) {
    const { ctx } = chart;
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.9)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
  },
  afterDatasetsDraw(chart: any) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    const dataset = chart.data.datasets[0];

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = '#e5e7eb';
    ctx.font = '500 12px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    meta.data.forEach((bar: any, index: number) => {
      const value = dataset.data[index] as number | undefined;
      if (value == null) return;
      ctx.fillText(String(value), bar.x, bar.y - 6);
    });
    ctx.restore();
  },
};

Chart.register(barExtrasPlugin);

/* =======================
   VIEW MODEL (UI ONLY)
======================= */
interface RecentScanView {
  productName: string;
  qrCode: string;
  location: string;
  device: string;
  createdAt: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [CommonModule, RouterLink, FormsModule],
})
export class HomeComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  /* =======================
     AUTH
  ======================= */
  me: Me | null = null;

  /* =======================
     DASHBOARD DATA
  ======================= */
  loading = true;
  summary: DashboardSummary | null = null;

  /** 👉 DỮ LIỆU HIỂN THỊ CHO UI (KHÔNG ĐỤNG SUMMARY) */
  recentScanViews: RecentScanView[] = [];

  /* =======================
     CHART
  ======================= */
  @ViewChild('overviewChart')
  overviewChartRef?: ElementRef<HTMLCanvasElement>;

  private chart: Chart | null = null;
  private sub?: Subscription;

  private readonly labels = ['Sản phẩm', 'Lô hàng', 'QR Code'];
  private readonly labelIcons = ['📦', '📦', '🔗'];

  private chartData: ChartConfiguration<'bar'>['data'] = {
    labels: this.labels,
    datasets: [
      {
        label: 'Số lượng',
        data: [0, 0, 0],
        borderRadius: 12,
        barPercentage: 0.55,
        categoryPercentage: 0.6,
        maxBarThickness: 70,
      },
    ],
  };

  private chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 900, easing: 'easeOutCubic' },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e2e8f0',
          font: { size: 13, weight: 500 },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.96)',
        titleColor: '#e5e7eb',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.5)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#cbd5e1',
          callback: (_: any, index: number) =>
            `${this.labelIcons[index]} ${this.labels[index]}`,
        },
      },
      y: {
        beginAtZero: true,
        ticks: { color: '#cbd5e1', stepSize: 10 },
      },
    },
  };

  constructor(
    private auth: AuthService,
    private dashboard: DashboardService,
    private router: Router,
  ) {}

  /* =======================
     LIFECYCLE
  ======================= */
  ngOnInit(): void {
    this.auth.fetchMe().subscribe({
      next: (me) => (this.me = me),
      error: () => (this.me = null),
    });

    this.loadDashboard();
  }

  ngAfterViewInit(): void {
    this.tryRenderChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
    this.sub?.unsubscribe();
  }

  /* =======================
     LOAD DASHBOARD
  ======================= */
  private loadDashboard(): void {
    this.loading = true;

    this.sub = this.dashboard.getDashboardSummary(5).subscribe({
      next: (data) => {
        this.summary = data;

        // ✅ MAP UI RIÊNG – KHÔNG ĐỤNG DATA GỐC
        this.recentScanViews = (data.recentScans || []).map((s) => ({
          productName: s.qrcode?.product?.name || 'Không rõ sản phẩm',
          qrCode: s.qrcode?.code || '',
          location: this.formatLocation(s.location),
          device: this.detectDevice(s.device),
          createdAt: s.createdAt,
        }));

        this.updateChart();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  /* =======================
     CHART LOGIC
  ======================= */
  private updateChart(): void {
    if (!this.summary) return;

    this.chartData.datasets[0].data = [
      this.summary.totalProducts,
      this.summary.totalBatches,
      this.summary.totalQRCodes,
    ];

    if (this.chart) {
      this.chart.update();
    } else {
      this.tryRenderChart();
    }
  }

  private tryRenderChart(): void {
    if (!this.overviewChartRef || this.chart) return;
    const ctx = this.overviewChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: this.chartData,
      options: this.chartOptions,
    });
  }

  /* =======================
     SEARCH
  ======================= */
  searchTerm = '';

  onSearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return;

    if (term.startsWith('qr-')) {
      this.router.navigate(['/dashboard/qrcodes'], {
        queryParams: { search: term },
      });
    } else if (term.startsWith('batch') || term.startsWith('lh-')) {
      this.router.navigate(['/dashboard/batches'], {
        queryParams: { search: term },
      });
    } else {
      this.router.navigate(['/dashboard/products'], {
        queryParams: { search: term },
      });
    }
  }

  /* =======================
     HELPERS
  ======================= */
  private detectDevice(ua?: string | null): string {
    if (!ua) return 'Thiết bị không rõ';
    const s = ua.toLowerCase();

    if (s.includes('iphone')) return 'iPhone';
    if (s.includes('android')) return 'Android';
    if (s.includes('windows')) return 'Windows PC';
    if (s.includes('macintosh')) return 'Mac';
    return 'Thiết bị khác';
  }

  private formatLocation(loc?: string | null): string {
    if (!loc) return 'Không rõ vị trí';
    return loc;
  }
}
