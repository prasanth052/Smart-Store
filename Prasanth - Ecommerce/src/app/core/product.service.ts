import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { MOCK_PRODUCTS, ProductItem } from './mock-products';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Bumped to _v2 when the catalogue moved from MOCK_PRODUCTS to the API.
  // Browsers that used the app before still hold a cache of the sample data
  // under the old key, which would otherwise mask the real products forever.
  private readonly STORAGE_KEY = 'smartstore_master_products_v2';
  private isBrowser: boolean;

  private productsSubject = new BehaviorSubject<ProductItem[]>([]);
  products$ = this.productsSubject.asObservable();

  /** False until the first API response — or its failure — has been handled. */
  hasLoaded = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private api: ApiService
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.initializeProducts();
  }

  private initializeProducts(): void {
    // Nothing to fetch while server-rendering; the browser loads the
    // catalogue once it hydrates.
    if (!this.isBrowser) return;

    // Show the previous catalogue straight away so the grid is not empty
    // while the request is in flight — the API's free tier can take close to
    // a minute to wake from idle.
    const cached = this.readCache();
    if (cached.length > 0) {
      this.productsSubject.next(cached);
    }

    this.loadFromApi(cached);
  }

  private loadFromApi(fallback: ProductItem[]): void {
    this.api.getAllproducts().subscribe({
      next: (list) => {
        this.hasLoaded = true;
        // An empty catalogue is a legitimate answer, so it is stored as-is
        // rather than being papered over with the sample data.
        this.saveProducts(this.enrichProductList(list));
      },
      error: (err) => {
        this.hasLoaded = true;
        console.error('Could not load products from the API:', err);
        // Fall back to whatever was cached, and only to the samples when
        // there is no cache either, so the storefront still renders.
        if (fallback.length === 0) {
          this.saveProducts(this.enrichProductList(MOCK_PRODUCTS));
        }
      }
    });
  }

  private readCache(): ProductItem[] {
    if (!this.isBrowser) return [];
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Ignoring unreadable product cache:', e);
    }
    return [];
  }

  /** Re-read the catalogue from the API, leaving the current list on screen until it lands. */
  refresh(): void {
    this.loadFromApi(this.productsSubject.value);
  }

  private enrichProductList(list: any[]): ProductItem[] {
    return list.map((p, idx) => {
      const base = Number(p.basePrice) || 999;
      const discount = Number(p.discount) || 0;
      const finalPrice = p.finalPrice || Math.max(1, Math.round(base - (base * discount) / 100));
      const costPrice = p.costPrice || Math.round(finalPrice * 0.75);
      const profit = finalPrice - costPrice;
      const margin = finalPrice > 0 ? Math.round((profit / finalPrice) * 100) : 0;
      const stock = Number(p.stock) !== undefined ? Number(p.stock) : 25;

      let stockStatus = 'In Stock';
      if (stock === 0) stockStatus = 'Out of Stock';
      else if (stock <= 10) stockStatus = 'Low Stock';

      return {
        ...p,
        _id: String(p._id || `prod-${100 + idx}`),
        productName: p.productName || p.title || 'Untitled Product',
        brand: p.brand || 'Brand',
        category: p.category || 'Electronics',
        sku: p.sku || `SKU-${1000 + idx}`,
        basePrice: base,
        discount: discount,
        finalPrice: finalPrice,
        costPrice: costPrice,
        profit: profit,
        margin: margin,
        stock: stock,
        stockStatus: stockStatus,
        images: Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.image ? [p.image] : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80']),
        FullDesc: p.FullDesc || p.description || 'Premium flagship quality with genuine brand warranty.',
        rating: p.rating || 4.5,
        numReviews: p.numReviews || 120,
        freeShipping: p.freeShipping !== undefined ? p.freeShipping : true,
        isAssured: p.isAssured !== undefined ? p.isAssured : true,
        isBestSeller: p.isBestSeller !== undefined ? p.isBestSeller : false,
        Returanable: p.Returanable !== undefined ? !!p.Returanable : true,
        Retrundays: p.Retrundays !== undefined ? Number(p.Retrundays) : 7
      };
    });
  }

  private saveProducts(list: ProductItem[]): void {
    this.productsSubject.next(list);
    if (this.isBrowser) {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
      } catch (e) {
        console.error('Failed to save products to localStorage:', e);
      }
    }
  }

  get currentProducts(): ProductItem[] {
    return this.productsSubject.value;
  }

  addProduct(newProductData: any): ProductItem {
    const list = [...this.productsSubject.value];
    const base = Number(newProductData.basePrice || newProductData.mrp) || 999;
    const discount = Number(newProductData.discount) || 0;
    const finalPrice = Math.max(1, Math.round(base - (base * discount) / 100));
    const costPrice = Number(newProductData.costPrice) || Math.round(finalPrice * 0.75);
    const profit = finalPrice - costPrice;
    const margin = finalPrice > 0 ? Math.round((profit / finalPrice) * 100) : 0;
    const stock = Number(newProductData.stock) !== undefined ? Number(newProductData.stock) : 30;

    let stockStatus = 'In Stock';
    if (stock === 0) stockStatus = 'Out of Stock';
    else if (stock <= 10) stockStatus = 'Low Stock';

    const created: ProductItem = {
      _id: `prod-${Date.now()}`,
      productName: newProductData.productName.trim(),
      brand: newProductData.brand.trim(),
      category: newProductData.category,
      sku: newProductData.sku ? newProductData.sku.trim() : `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      basePrice: base,
      discount: discount,
      finalPrice: finalPrice,
      costPrice: costPrice,
      profit: profit,
      margin: margin,
      stock: stock,
      stockStatus: stockStatus,
      images: Array.isArray(newProductData.images) && newProductData.images.length > 0
        ? newProductData.images
        : (newProductData.imageUrl ? [newProductData.imageUrl.trim()] : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80']),
      FullDesc: newProductData.fullDescription || newProductData.FullDesc || 'Premium product with express 1-day delivery.',
      rating: 4.8,
      numReviews: 1,
      freeShipping: newProductData.freeShipping !== undefined ? !!newProductData.freeShipping : true,
      isAssured: newProductData.isAssured !== undefined ? !!newProductData.isAssured : true,
      isBestSeller: newProductData.isBestSeller !== undefined ? !!newProductData.isBestSeller : false,
      Returanable: true,
      Retrundays: 7
    };

    const updatedList = [created, ...list];
    this.saveProducts(updatedList);
    return created;
  }

  updateProduct(updatedData: any): boolean {
    const list = [...this.productsSubject.value];
    const idx = list.findIndex((p) => p._id === updatedData._id);
    if (idx === -1) return false;

    const base = Number(updatedData.basePrice) || list[idx].basePrice;
    const discount = updatedData.discount !== undefined ? Number(updatedData.discount) : list[idx].discount;
    const finalPrice = Math.max(1, Math.round(base - (base * discount) / 100));
    const costPrice = updatedData.costPrice !== undefined ? Number(updatedData.costPrice) : Math.round(finalPrice * 0.75);
    const profit = finalPrice - costPrice;
    const margin = finalPrice > 0 ? Math.round((profit / finalPrice) * 100) : 0;
    const stock = updatedData.stock !== undefined ? Number(updatedData.stock) : list[idx].stock;

    let stockStatus = 'In Stock';
    if (stock === 0) stockStatus = 'Out of Stock';
    else if (stock <= 10) stockStatus = 'Low Stock';

    list[idx] = {
      ...list[idx],
      ...updatedData,
      basePrice: base,
      discount: discount,
      finalPrice: finalPrice,
      costPrice: costPrice,
      profit: profit,
      margin: margin,
      stock: stock,
      stockStatus: stockStatus
    };

    this.saveProducts(list);
    return true;
  }

  deleteProduct(productId: string): boolean {
    const list = this.productsSubject.value.filter((p) => p._id !== productId);
    this.saveProducts(list);
    return true;
  }

  restockProduct(productId: string, quantity: number): boolean {
    const list = [...this.productsSubject.value];
    const idx = list.findIndex((p) => p._id === productId);
    if (idx === -1) return false;

    const newStock = Math.max(0, (list[idx].stock || 0) + quantity);
    let stockStatus = 'In Stock';
    if (newStock === 0) stockStatus = 'Out of Stock';
    else if (newStock <= 10) stockStatus = 'Low Stock';

    list[idx] = {
      ...list[idx],
      stock: newStock,
      stockStatus: stockStatus
    };

    this.saveProducts(list);
    return true;
  }

  resetToDefaults(): void {
    this.refresh();
  }
}
