import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ProductService } from '../../core/product.service';

@Component({
  selector: 'app-stock-check',
  templateUrl: './stock-check.component.html',
  styleUrls: ['./stock-check.component.scss'],
})
export class StockCheckComponent implements OnInit {
  isBrowser: boolean;
  stockList: any[] = [];
  filteredList: any[] = [];

  currentFilter: 'all' | 'low' | 'out' | 'healthy' = 'all';
  searchQuery: string = '';

  constructor(
    private productService: ProductService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.productService.products$.subscribe((products) => {
      this.stockList = (products || []).map((p) => ({
        ...p,
        assetValue: (p.stock || 0) * (p.finalPrice || 0),
        statusColor: p.stock > 10 ? 'text-emerald-400 bg-emerald-950 border-emerald-500/30' : (p.stock > 0 ? 'text-amber-400 bg-amber-950 border-amber-500/30' : 'text-rose-400 bg-rose-950 border-rose-500/30')
      }));
      this.applyFilter();
    });
  }

  setFilter(filter: 'all' | 'low' | 'out' | 'healthy'): void {
    this.currentFilter = filter;
    this.applyFilter();
  }

  applyFilter(): void {
    let list = [...this.stockList];

    if (this.currentFilter === 'low') {
      list = list.filter((p) => p.stock > 0 && p.stock <= 10);
    } else if (this.currentFilter === 'out') {
      list = list.filter((p) => p.stock === 0);
    } else if (this.currentFilter === 'healthy') {
      list = list.filter((p) => p.stock > 10);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.productName?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q)
      );
    }

    this.filteredList = list;
  }

  restock(item: any, quantity: number): void {
    this.productService.restockProduct(item._id, quantity);
    alert(`Added +${quantity} units to ${item.productName}.`);
  }

  // Summary counts
  get totalItemsCount(): number {
    return this.stockList.length;
  }

  get lowStockCount(): number {
    return this.stockList.filter((p) => p.stock > 0 && p.stock <= 10).length;
  }

  get outOfStockCount(): number {
    return this.stockList.filter((p) => p.stock === 0).length;
  }

  get totalInventoryValuation(): number {
    return this.stockList.reduce((sum, p) => sum + ((p.stock || 0) * (p.finalPrice || 0)), 0);
  }
}
