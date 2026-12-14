import { SharedService } from './../../shared/services/shared.service';
import {
  AfterViewInit,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ApiService } from '../../core/api.service';
import { CartService } from '../../core/cart.service';
import { ProductService } from '../../core/product.service';
import { SnackbarService } from '../../shared/custom-snackbar/SnackbarService';
import { MOCK_PRODUCTS } from '../../core/mock-products';

@Component({
  selector: 'app-products-list',
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.scss',
})
export class ProductsListComponent implements OnInit, OnDestroy, AfterViewInit {
  Products: any[] = [];
  displayedProducts: any[] = [];
  allLoadedProducts: any[] = [];
  totalProducts: number = 0;
  isLoading = true;
  loadError = '';

  viewMode: 'grid' | 'list' = 'grid';
  currentSort: string = 'featured';

  // Quick filter chips
  filterAssured: boolean = false;
  filterHighRating: boolean = false;
  filterBigDiscount: boolean = false;
  filterInStock: boolean = false;

  // Active category
  selectedCategory: string = '';

  // Label and filter value for the mobile dock's one category shortcut,
  // derived in processProducts() rather than hardcoded to a category the
  // catalogue may not contain.
  primaryCategory: string = '';

  // Quick View Modal
  quickViewProduct: any | null = null;
  loadingProductId: string | null = null;

  // Hero Carousel
  carouselSlides = [
    {
      title: 'Mega Electronics Festival 2026',
      subtitle: 'Flagship Smartphones, Laptops & Audio',
      highlight: 'Up to 50% Off + Extra ₹5,000 Exchange Bonus',
      badge: 'LIMITED TIME DEAL',
      bgGradient: 'from-indigo-900 via-slate-900 to-amber-950',
      accentColor: 'text-amber-400',
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
      category: 'Mobiles'
    },
    {
      title: 'Sound of the Future 2026',
      subtitle: 'Next-Gen Noise Cancelling & Spatial Audio',
      highlight: 'Starting from ₹2,999 • No-Cost EMI Available',
      badge: 'AUDIO SPOTLIGHT',
      bgGradient: 'from-slate-900 via-violet-950 to-purple-900',
      accentColor: 'text-violet-400',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      category: 'Audio'
    },
    {
      title: 'Run The Streets in Style',
      subtitle: 'Performance Footwear & Minimalist Fashion',
      highlight: 'Flat 40% Off on Nike, Levi\'s & Top Brands',
      badge: 'TRENDING NOW',
      bgGradient: 'from-amber-950 via-slate-900 to-emerald-950',
      accentColor: 'text-emerald-400',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      category: 'Fashion'
    }
  ];
  currentSlide: number = 0;
  private carouselTimer: any;

  // Lightning Deal Countdown
  dealHours: string = '04';
  dealMinutes: string = '38';
  dealSeconds: string = '45';
  private countdownTimer: any;

  readonly placeholderImg =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='%23e5e7eb'/><text x='50%' y='50%' font-family='sans-serif' font-size='20' fill='%239ca3af' text-anchor='middle' dominant-baseline='middle'>No image</text></svg>";

  isBrowser: boolean;
  wishlistIds = new Set<string>();

  cartItems: any[] = [];

  snackbar = inject(SnackbarService);

  constructor(
    private apiService: ApiService,
    private router: Router,
    private snackBar: MatSnackBar,
    private cartService: CartService,
    private SharedService: SharedService,
    private productService: ProductService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    this.SharedService.wishlistIds$.subscribe((ids) => {
      this.wishlistIds = ids;
    });

    this.cartService.cartItems$.subscribe((items) => {
      this.cartItems = items || [];
    });

    this.getProducts();

    this.SharedService.filteredProducts$.subscribe((filtered) => {
      this.displayedProducts = filtered || [];
      this.totalProducts = this.displayedProducts.length;
    });

    this.SharedService.selectedCategory$.subscribe((cat) => {
      this.selectedCategory = cat || '';
    });

    this.SharedService.filterState$.subscribe((state) => {
      this.activeFilterState = state;
      this.filterAssured = state.assuredOnly;
      this.filterHighRating = state.minRating > 0;
      this.filterBigDiscount = state.discounts.length > 0;
      this.filterInStock = state.inStockOnly;
    });

    if (this.isBrowser) {
      this.startCountdown();
      this.startCarousel();
    }
  }

  ngAfterViewInit() {}

  ngOnDestroy() {
    if (this.carouselTimer) clearInterval(this.carouselTimer);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
  }

  // --- CAROUSEL METHODS ---
  startCarousel() {
    this.carouselTimer = setInterval(() => {
      this.nextSlide();
    }, 5500);
  }

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.carouselSlides.length;
  }

  prevSlide() {
    this.currentSlide =
      (this.currentSlide - 1 + this.carouselSlides.length) %
      this.carouselSlides.length;
  }

  setSlide(index: number) {
    this.currentSlide = index;
    if (this.carouselTimer) {
      clearInterval(this.carouselTimer);
      this.startCarousel();
    }
  }

  // --- COUNTDOWN TIMER ---
  startCountdown() {
    let totalSeconds = 4 * 3600 + 38 * 60 + 45;
    this.countdownTimer = setInterval(() => {
      if (totalSeconds > 0) {
        totalSeconds--;
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        this.dealHours = h < 10 ? '0' + h : '' + h;
        this.dealMinutes = m < 10 ? '0' + m : '' + m;
        this.dealSeconds = s < 10 ? '0' + s : '' + s;
      }
    }, 1000);
  }

  // --- PRODUCT RETRIEVAL & ENRICHMENT ---
  getProducts() {
    this.isLoading = true;
    this.loadError = '';

    this.productService.products$.subscribe((list) => {
      // Until the first response lands the subject still holds its empty
      // seed; processing that would replace the skeleton with a misleading
      // "no products found" before the API has had a chance to answer.
      if (Array.isArray(list) && (list.length > 0 || this.productService.hasLoaded)) {
        this.processProducts(list);
      }
    });
  }

  private processProducts(rawList: any[]) {
    this.Products = rawList.map((product: any) => ({
      ...product,
      finalPrice:
        product.finalPrice ||
        (product.basePrice - (product.basePrice * (product.discount || 0)) / 100),
      rating: product.rating || 4.5,
      numReviews: product.numReviews || Math.floor(Math.random() * 3000 + 500),
      isAssured: product.isAssured ?? true,
      stockStatus:
        product.stock === 0
          ? 'Out of Stock'
          : product.stock > 10
          ? 'In Stock'
          : 'Low Stock',
    }));

    this.allLoadedProducts = [...this.Products];
    this.displayedProducts = [...this.Products];
    this.totalProducts = this.Products.length;
    this.primaryCategory = this.pickPrimaryCategory(this.Products);
    this.SharedService.setProducts(this.Products);
    this.isLoading = false;
  }

  /** The best-stocked category, used as the mobile dock's shortcut. */
  private pickPrimaryCategory(products: any[]): string {
    const counts = new Map<string, number>();
    for (const product of products) {
      const raw = (product.category || '').trim();
      if (!raw) continue;
      counts.set(raw, (counts.get(raw) || 0) + 1);
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    return top ? top[0].replace(/\b\w/g, (c) => c.toUpperCase()) : '';
  }

  // --- FILTER & SORT ACTIONS ---
  filterByCategory(categoryKey: string) {
    this.selectedCategory = categoryKey;
    this.SharedService.setCategory(categoryKey);
  }

  toggleQuickFilter(type: 'assured' | 'rating' | 'discount' | 'stock') {
    if (type === 'assured') {
      this.filterAssured = !this.filterAssured;
      this.SharedService.setAssuredFilter(this.filterAssured);
    }
    if (type === 'rating') {
      this.filterHighRating = !this.filterHighRating;
      this.SharedService.setRatingFilter(this.filterHighRating ? 4.5 : 0);
    }
    if (type === 'discount') {
      this.filterBigDiscount = !this.filterBigDiscount;
      this.SharedService.applyFilter(this.filterBigDiscount ? [25] : [], []);
    }
    if (type === 'stock') {
      this.filterInStock = !this.filterInStock;
      this.SharedService.setInStockFilter(this.filterInStock);
    }
  }

  applyLocalFilters() {
    let list = [...this.allLoadedProducts];

    if (this.selectedCategory) {
      list = list.filter(
        (p) => p.category?.toLowerCase() === this.selectedCategory.toLowerCase()
      );
    }
    if (this.filterAssured) {
      list = list.filter((p) => p.isAssured);
    }
    if (this.filterHighRating) {
      list = list.filter((p) => p.rating >= 4.5);
    }
    if (this.filterBigDiscount) {
      list = list.filter((p) => p.discount >= 25);
    }
    if (this.filterInStock) {
      list = list.filter((p) => p.stock > 0);
    }

    this.displayedProducts = list;
    this.applySort(this.currentSort);
  }

  onSortChange(event: any) {
    const val = event.target.value;
    this.currentSort = val;
    this.applySort(val);
  }

  applySort(sortKey: string) {
    if (sortKey === 'price-low') {
      this.displayedProducts.sort((a, b) => a.finalPrice - b.finalPrice);
    } else if (sortKey === 'price-high') {
      this.displayedProducts.sort((a, b) => b.finalPrice - a.finalPrice);
    } else if (sortKey === 'rating') {
      this.displayedProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortKey === 'discount') {
      this.displayedProducts.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    } else {
      // 'featured'
      this.displayedProducts.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
    }
  }

  activeFilterState: any = {
    category: '',
    search: '',
    discounts: [],
    priceRanges: [],
    minRating: 0,
    assuredOnly: false,
    inStockOnly: false,
    wishlistOnly: false,
    activeCount: 0
  };

  removeCategoryFilter() {
    this.filterByCategory('');
  }
  removeSearchFilter() {
    this.SharedService.Search('');
  }
  removeRatingFilter() {
    this.filterHighRating = false;
    this.SharedService.setRatingFilter(0);
  }
  removeAssuredFilter() {
    this.filterAssured = false;
    this.SharedService.setAssuredFilter(false);
  }
  removeStockFilter() {
    this.filterInStock = false;
    this.SharedService.setInStockFilter(false);
  }
  removeDiscountFilter() {
    this.filterBigDiscount = false;
    this.SharedService.applyFilter([], this.activeFilterState.priceRanges, this.activeFilterState.minRating, this.activeFilterState.assuredOnly, this.activeFilterState.inStockOnly);
  }
  removeWishlistFilter() {
    this.SharedService.setWishlistFilter(false);
  }

  resetAllFilters() {
    this.filterByCategory('');
    this.filterAssured = false;
    this.filterHighRating = false;
    this.filterBigDiscount = false;
    this.filterInStock = false;
    this.SharedService.clearAllFilters();
  }

  // --- WISHLIST ---
  private loadWishlist(): string[] {
    if (!this.isBrowser) return ['prod-101', 'prod-102', 'prod-105', 'prod-107'];
    try {
      let raw = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (!Array.isArray(raw) || raw.length === 0) {
        raw = ['prod-101', 'prod-102', 'prod-105', 'prod-107'];
        localStorage.setItem('wishlist', JSON.stringify(raw));
      }
      return raw;
    } catch {
      return ['prod-101', 'prod-102', 'prod-105', 'prod-107'];
    }
  }

  isInWishlist(product: any): boolean {
    return this.wishlistIds.has(String(product._id));
  }

  toggleWishlist(product: any) {
    const added = this.SharedService.toggleWishlist(product._id);
    this.snackbar.openSnackBar(
      product.productName,
      added ? 'Added to favorites!' : 'Removed from favorites',
      'success'
    );
  }

  // --- CART CONTROLLER (IN-CARD QUANTITY 2026 STYLE) ---
  getCartQuantity(product: any): number {
    const key = product._id || product.id;
    const found = this.cartItems.find((it) => (it._id || it.id) === key);
    return found ? found.quantity || 1 : 0;
  }

  addToCart(product: any): void {
    this.loadingProductId = product._id;
    setTimeout(() => {
      this.cartService.addToCart(product);
      this.loadingProductId = null;
      this.snackbar.openSnackBar(product.productName, 'Added to cart!', 'success');
    }, 150);
  }

  incrementCart(product: any): void {
    this.cartService.addToCart(product);
  }

  decrementCart(product: any): void {
    const key = product._id || product.id;
    const items = [...this.cartItems];
    const index = items.findIndex((it) => (it._id || it.id) === key);
    if (index >= 0) {
      if (items[index].quantity > 1) {
        items[index].quantity -= 1;
      } else {
        items.splice(index, 1);
      }
      this.cartService.updateCart(items);
    }
  }

  // --- NAVIGATION & QUICK VIEW ---
  goToProduct(product: any) {
    this.SharedService.setSelectedProduct(product);
    this.router.navigate(['/products/product-details']);
  }

  openQuickView(product: any) {
    this.quickViewProduct = product;
  }

  closeQuickView() {
    this.quickViewProduct = null;
  }
}
