import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService, Product } from '../../../../core/services/product.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss'],
})
export class ProductDetailComponent implements OnInit {
  loading = true;
  error: string | null = null;
  product: Product | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'ID sản phẩm không hợp lệ';
      this.loading = false;
      return;
    }

    this.productService.get(id).subscribe({
      next: (p) => {
        this.product = p;
        this.loading = false;
      },
      error: () => {
        this.error = 'Không tìm thấy sản phẩm';
        this.loading = false;
      },
    });
  }

  back(): void {
    this.router.navigate(['/dashboard/products']);
  }

  edit(): void {
    if (!this.product) return;
    this.router.navigate(['/dashboard/products', this.product.id, 'edit']);
  }

  get statusLabel(): string {
    switch (this.product?.productStatus) {
      case 'active': return 'Đang kinh doanh';
      case 'inactive': return 'Ngưng bán';
      case 'recall': return 'Thu hồi';
      default: return 'Nháp';
    }
  }
}
