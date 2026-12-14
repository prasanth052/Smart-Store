import { BehaviorSubject } from 'rxjs';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface FilterState {
  category: string;
  search: string;
  discounts: number[];
  priceRanges: { min: number; max: number }[];
  minRating: number;
  assuredOnly: boolean;
  inStockOnly: boolean;
  wishlistOnly: boolean;
  activeCount: number;
}

@Injectable({
  providedIn: 'root',
})
export class SharedService {
  isBrowser: boolean;

  private _originalProducts: any[] = [];

  private filteredProductsSubject = new BehaviorSubject<any[]>([]);
  filteredProducts$ = this.filteredProductsSubject.asObservable();

  private categorySource = new BehaviorSubject<string>('');
  selectedCategory$ = this.categorySource.asObservable();

  private selectedProductSubject = new BehaviorSubject<any | null>(null);
  selectedProduct$ = this.selectedProductSubject.asObservable();

  // Filter states
  private activeSearch: string = '';
  private activeDiscounts: number[] = [];
  private activePriceRanges: { min: number; max: number }[] = [];
  private activeRating: number = 0;
  private activeAssuredOnly: boolean = false;
  private activeInStockOnly: boolean = false;
  private activeWishlistOnly: boolean = false;
  private activeSort: { field: string; direction: 'asc' | 'desc' } | null = null;

  private wishlistIdsSubject = new BehaviorSubject<Set<string>>(new Set<string>());
  wishlistIds$ = this.wishlistIdsSubject.asObservable();

  private isWishlistActiveSubject = new BehaviorSubject<boolean>(false);
  isWishlistActive$ = this.isWishlistActiveSubject.asObservable();

  private filterStateSubject = new BehaviorSubject<FilterState>({
    category: '',
    search: '',
    discounts: [],
    priceRanges: [],
    minRating: 0,
    assuredOnly: false,
    inStockOnly: false,
    wishlistOnly: false,
    activeCount: 0
  });
  filterState$ = this.filterStateSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);

    if (this.isBrowser) {
      this.initWishlist();
      const saved = sessionStorage.getItem('products');
      if (saved) {
        try {
          this._originalProducts = JSON.parse(saved);
          this.filteredProductsSubject.next(this._originalProducts);
        } catch {}
      }

      const savedCategory = sessionStorage.getItem('Category') || '';
      this.categorySource.next(savedCategory);

      const selectedProduct = sessionStorage.getItem('selectedProduct');
      if (selectedProduct) {
        try {
          this.selectedProductSubject.next(JSON.parse(selectedProduct));
        } catch {}
      }
    }
  }

  setProducts(products: any[]) {
    this._originalProducts = products;
    if (this.isBrowser) {
      sessionStorage.setItem('products', JSON.stringify(products));
    }
    this.applyAllFilters();
  }

  setCategory(category: string) {
    if (this.isBrowser) {
      sessionStorage.setItem('Category', category);
    }
    this.categorySource.next(category);
    this.applyAllFilters();
  }

  setSelectedProduct(product: any) {
    if (this.isBrowser) {
      sessionStorage.setItem('selectedProduct', JSON.stringify(product));
    }
    this.selectedProductSubject.next(product);
  }

  applyFilter(
    discounts: number[],
    priceRanges: { min: number; max: number }[],
    minRating: number = 0,
    assuredOnly: boolean = false,
    inStockOnly: boolean = false
  ) {
    this.activeDiscounts = discounts;
    this.activePriceRanges = priceRanges;
    this.activeRating = minRating;
    this.activeAssuredOnly = assuredOnly;
    this.activeInStockOnly = inStockOnly;
    this.applyAllFilters();
  }

  setRatingFilter(rating: number) {
    this.activeRating = rating;
    this.applyAllFilters();
  }

  setAssuredFilter(assuredOnly: boolean) {
    this.activeAssuredOnly = assuredOnly;
    this.applyAllFilters();
  }

  setInStockFilter(inStockOnly: boolean) {
    this.activeInStockOnly = inStockOnly;
    this.applyAllFilters();
  }

  setWishlistFilter(wishlistOnly: boolean) {
    this.activeWishlistOnly = wishlistOnly;
    this.isWishlistActiveSubject.next(wishlistOnly);
    this.applyAllFilters();
  }

  initWishlist(): void {
    if (!this.isBrowser) return;
    try {
      let raw = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (!Array.isArray(raw) || raw.length === 0) {
        raw = ['prod-101', 'prod-102', 'prod-105', 'prod-107'];
        localStorage.setItem('wishlist', JSON.stringify(raw));
      }
      this.wishlistIdsSubject.next(new Set(raw.map((id: any) => String(id))));
    } catch {
      this.wishlistIdsSubject.next(new Set(['prod-101', 'prod-102', 'prod-105', 'prod-107']));
    }
  }

  toggleWishlist(productId: string): boolean {
    const current = new Set(this.wishlistIdsSubject.value);
    const id = String(productId);
    let added = false;
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
      added = true;
    }

    this.wishlistIdsSubject.next(current);
    if (this.isBrowser) {
      localStorage.setItem('wishlist', JSON.stringify([...current]));
    }

    if (this.activeWishlistOnly) {
      this.applyAllFilters();
    }
    return added;
  }

  Search(search: string) {
    this.activeSearch = search.trim();
    this.applyAllFilters();
  }

  applySort(field: string, direction: 'asc' | 'desc') {
    this.activeSort = { field, direction };
    this.applyAllFilters();
  }

  clearAllFilters() {
    this.activeSearch = '';
    this.activeDiscounts = [];
    this.activePriceRanges = [];
    this.activeRating = 0;
    this.activeAssuredOnly = false;
    this.activeInStockOnly = false;
    this.activeWishlistOnly = false;
    this.activeSort = null;
    this.setCategory('');
  }

  private applyAllFilters() {
    let filtered = [...this._originalProducts];

    // If viewing Wishlist, show all saved products across categories unless category was explicitly clicked while in wishlist
    const selectedCategory = this.categorySource.value;
    if (!this.activeWishlistOnly && selectedCategory && selectedCategory.toLowerCase() !== 'all') {
      filtered = filtered.filter(
        product =>
          product.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (this.activeDiscounts.length) {
      filtered = filtered.filter(product =>
        this.activeDiscounts.some(d => (product.discount || 0) >= d)
      );
    }

    if (this.activePriceRanges.length) {
      filtered = filtered.filter(product =>
        this.activePriceRanges.some(
          range =>
            product.finalPrice >= range.min && product.finalPrice <= range.max
        )
      );
    }

    if (this.activeRating > 0) {
      filtered = filtered.filter(product => (product.rating || 0) >= this.activeRating);
    }

    if (this.activeAssuredOnly) {
      filtered = filtered.filter(product => product.isAssured);
    }

    if (this.activeInStockOnly) {
      filtered = filtered.filter(product => (product.stock || 0) > 0);
    }

    if (this.activeWishlistOnly) {
      const wishlistIds = this.wishlistIdsSubject.value;
      filtered = filtered.filter(product => wishlistIds.has(String(product._id)));
    }

    if (this.activeSearch) {
      const keyword = this.activeSearch.toLowerCase();
      filtered = filtered.filter(
        product =>
          (product.productName && product.productName.toLowerCase().includes(keyword)) ||
          (product.title && product.title.toLowerCase().includes(keyword)) ||
          (product.brand && product.brand.toLowerCase().includes(keyword)) ||
          (product.category && product.category.toLowerCase().includes(keyword)) ||
          (product.FullDesc && product.FullDesc.toLowerCase().includes(keyword))
      );
    }

    if (this.activeSort) {
      const { field, direction } = this.activeSort;
      filtered.sort((a, b) => {
        const valA = a[field];
        const valB = b[field];

        if (typeof valA === 'string' && typeof valB === 'string') {
          return direction === 'asc'
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        } else {
          return direction === 'asc' ? (valA || 0) - (valB || 0) : (valB || 0) - (valA || 0);
        }
      });
    }

    let count = 0;
    if (selectedCategory) count++;
    if (this.activeSearch) count++;
    if (this.activeDiscounts.length) count += this.activeDiscounts.length;
    if (this.activePriceRanges.length) count += this.activePriceRanges.length;
    if (this.activeRating > 0) count++;
    if (this.activeAssuredOnly) count++;
    if (this.activeInStockOnly) count++;
    if (this.activeWishlistOnly) count++;

    this.filterStateSubject.next({
      category: selectedCategory,
      search: this.activeSearch,
      discounts: [...this.activeDiscounts],
      priceRanges: [...this.activePriceRanges],
      minRating: this.activeRating,
      assuredOnly: this.activeAssuredOnly,
      inStockOnly: this.activeInStockOnly,
      wishlistOnly: this.activeWishlistOnly,
      activeCount: count
    });

    this.filteredProductsSubject.next(filtered);
  }

  // SideNav Close And Open
  private sidenavOpenSubject = new BehaviorSubject<boolean>(false);
  sidenavOpen$ = this.sidenavOpenSubject.asObservable();

  toggle(): void {
    this.sidenavOpenSubject.next(!this.sidenavOpenSubject.value);
  }

  open(): void {
    this.sidenavOpenSubject.next(true);
  }

  close(): void {
    this.sidenavOpenSubject.next(false);
  }
}
