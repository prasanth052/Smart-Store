import { Component, Inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { PRODUCT_CATEGORIES } from '../../core/product-categories';
import { AdminserviceService } from '../service/adminservice.service';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { ProductService } from '../../core/product.service';

@Component({
  selector: 'app-product-manage',
  templateUrl: './product-manage.component.html',
  styleUrls: ['./product-manage.component.scss'],
})
export class ProductManageComponent implements OnInit {
  isBrowser: boolean;
  dataSource = new MatTableDataSource<any>();
  allProducts: any[] = [];

  // Filter models
  searchTerm: string = '';
  selectedCategory: string = 'all';
  selectedStockStatus: string = 'all';

  // Mirrors the API's category enum; see core/product-categories.ts. The
  // template adds the "all" option used by the filter.
  categories = PRODUCT_CATEGORIES;

  // Editing state modal
  editingProduct: any | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private productService: ProductService,
    private adminService: AdminserviceService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.productService.products$.subscribe((products) => {
      this.allProducts = products || [];
      this.applyFilters();
    });
  }

  applyFilters(): void {
    let filtered = [...this.allProducts];

    // Search query
    if (this.searchTerm.trim()) {
      const q = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.productName?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }

    // Category
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(
        (p) => p.category?.toLowerCase() === this.selectedCategory.toLowerCase()
      );
    }

    // Stock Status
    if (this.selectedStockStatus !== 'all') {
      filtered = filtered.filter(
        (p) => p.stockStatus?.toLowerCase() === this.selectedStockStatus.toLowerCase()
      );
    }

    this.dataSource.data = filtered;
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  // Edit Product Modal
  openEditModal(product: any): void {
    this.editingProduct = { ...product };
  }

  closeEditModal(): void {
    this.editingProduct = null;
  }

  onEditImageFileSelected(event: any): void {
    const file: File = event.target.files?.[0];
    if (!file || !this.editingProduct) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size exceeds 5MB! Please select an image under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result as string;
      this.editingProduct.images = [base64Data];
    };
    reader.readAsDataURL(file);
  }

  /**
   * Only the fields the API actually stores. sku, costPrice, margin and the
   * other enrichment values exist on the client alone, and echoing _id back
   * makes MongoDB reject the write as a change to an immutable field.
   */
  private toUpdatePayload(product: any): any {
    return {
      id: product._id,
      productName: product.productName,
      brand: product.brand,
      category: product.category,
      basePrice: Number(product.basePrice),
      discount: Number(product.discount) || 0,
      stock: Number(product.stock),
      images: product.images
    };
  }

  /** Pull something readable out of the API's error shapes. */
  private describeError(err: any): string {
    const body = err?.error;
    if (Array.isArray(body?.details) && body.details.length) return body.details.join(', ');
    return body?.error || body?.message || err?.message || 'Unknown error';
  }

  saveProductEdit(): void {
    if (!this.editingProduct) return;
    const name = this.editingProduct.productName;

    this.adminService.updateProduct(this.toUpdatePayload(this.editingProduct)).subscribe({
      next: () => {
        // Re-read from the API rather than trusting the local copy, so the
        // grid shows what was actually stored.
        this.productService.refresh();
        alert(`Product "${name}" updated successfully!`);
        this.closeEditModal();
      },
      error: (err) => {
        // Leave the modal open so the edit is not lost.
        alert(`Could not update "${name}": ${this.describeError(err)}`);
      }
    });
  }

  // Quick Restock on row
  quickRestock(product: any, amount: number): void {
    const newStock = Math.max(0, Number(product.stock || 0) + amount);

    this.adminService.updateProduct({ id: product._id, stock: newStock }).subscribe({
      next: () => {
        this.productService.refresh();
        alert(`Restocked +${amount} units for ${product.productName}.`);
      },
      error: (err) => {
        alert(`Could not restock ${product.productName}: ${this.describeError(err)}`);
      }
    });
  }

  // Delete product
  deleteProduct(product: any): void {
    const ok = confirm(
      `Remove "${product.productName}" from the catalog?\n\nThis deletes it from the database and cannot be undone.`
    );
    if (!ok) return;

    this.adminService.deleteProduct(product._id).subscribe({
      next: () => {
        this.productService.refresh();
        alert(`Product "${product.productName}" has been removed from catalog.`);
      },
      error: (err) => {
        alert(`Could not delete ${product.productName}: ${this.describeError(err)}`);
      }
    });
  }

  // Computed metrics
  get inStockCount(): number {
    return this.allProducts.filter((p) => p.stockStatus === 'In Stock').length;
  }

  get lowStockCount(): number {
    return this.allProducts.filter((p) => p.stockStatus === 'Low Stock').length;
  }

  get totalInventoryProfit(): number {
    return this.allProducts.reduce((sum, p) => sum + ((p.profit || 0) * (p.stock || 0)), 0);
  }
}
