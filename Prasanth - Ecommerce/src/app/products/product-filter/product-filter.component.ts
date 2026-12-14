import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SharedService } from '../../shared/services/shared.service';
import { MOCK_PRODUCTS } from '../../core/mock-products';

@Component({
  selector: 'app-product-filter',
  templateUrl: './product-filter.component.html',
  styleUrls: ['./product-filter.component.scss']
})
export class ProductFilterComponent implements OnInit {
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];
  allProducts: any[] = [];
  filteredProducts: any[] = [];

  constructor(
    private productService: ApiService,
    private shared: SharedService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.productService.getAllproducts().subscribe({
      next: (data: any[]) => {
        const raw = Array.isArray(data) && data.length > 0 ? data : MOCK_PRODUCTS;
        this.initProducts(raw);
      },
      error: () => {
        this.initProducts(MOCK_PRODUCTS);
      },
    });
  }

  private initProducts(data: any[]) {
    this.allProducts = data.map((p) => ({
      ...p,
      finalPrice: p.finalPrice || (p.basePrice - (p.basePrice * (p.discount || 0)) / 100)
    }));
    this.filteredProducts = [...this.allProducts];
    this.categories = [...new Set(data.map((p: any) => p.category).filter(Boolean))];
  }

  filterProducts(): void {
    this.filteredProducts = this.allProducts.filter(product => {
      const term = this.searchTerm.toLowerCase();
      const matchesSearch =
        (product.productName || '').toLowerCase().includes(term) ||
        (product.brand || '').toLowerCase().includes(term);
      const matchesCategory = !this.selectedCategory || product.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }

  selectProduct(product: any): void {
    this.shared.setSelectedProduct(product);
    this.router.navigate(['/products/product-details']);
  }
}
