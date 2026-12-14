import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, BehaviorSubject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { ApiService } from './../../core/api.service';
import { SharedService } from './../../shared/services/shared.service';
import { CartService } from '../../core/cart.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomSnackbarComponent } from '../../shared/custom-snackbar/custom-snackbar.component';
import { MOCK_PRODUCTS } from '../../core/mock-products';

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss'],
})
export class ProductDetailsComponent implements OnInit {
  selectedProduct: any = null;
  similarProducts: any[] = [];
  leftSpecs: any[] = [];
  rightSpecs: any[] = [];
  SpecficationLength = 0;
  Math = Math;

  mainImage: string = '';
  defaultMainImage: string = '';
  thumbImages: string[] = [];

  // Flipkart-Style Zoom & Magnifier Lens State
  isZoomActive: boolean = false;
  zoomBgPosition: string = '50% 50%';
  zoomBgSize: string = '260%'; // 2.6x zoom level
  lensLeft: number = 0;
  lensTop: number = 0;
  lensWidth: number = 140;
  lensHeight: number = 140;

  // Fullscreen Lightbox Zoom Modal
  isLightboxOpen: boolean = false;
  lightboxZoomLevel: number = 1;

  private productSubscription!: Subscription;
  private cartItemsSubject = new BehaviorSubject<number>(0);
  cartItems$ = this.cartItemsSubject.asObservable();

  enteredPincode = '600028';
  pincodeMessage = 'Fast Delivery available by Tomorrow 11 AM';
  pincodeDeliverable = true;

  isWishlisted: boolean = false;
  isBrowser: boolean;

  bankOffers = [
    { title: 'Bank Offer', desc: '10% instant discount up to ₹1,500 on HDFC & ICICI Credit Card EMI on orders above ₹5,000' },
    { title: 'Special Price', desc: 'Extra 5% off on prepaid UPI & RuPay card payments' },
    { title: 'No Cost EMI', desc: 'Zero down payment & No Cost EMI from ₹3,499/month on all major credit cards' },
    { title: 'Partner Offer', desc: 'Sign up for SmartStore Pay Later & get ₹500 instant cashback' }
  ];

  ratingStats = {
    average: 4.8,
    totalRatings: 4892,
    totalReviews: 612,
    stars5: 78,
    stars4: 14,
    stars3: 5,
    stars2: 2,
    stars1: 1
  };

  productReviews = [
    {
      name: 'Arun K.',
      rating: 5,
      date: '12 Nov 2026',
      verified: true,
      title: 'Outstanding Quality & Ultra Fast 1-Day Delivery',
      comment: 'Delivered in under 24 hours. The build quality and packaging are exceptional. Worth every single rupee!'
    },
    {
      name: 'Priya S.',
      rating: 5,
      date: '08 Nov 2026',
      verified: true,
      title: 'Exceeded all my expectations',
      comment: 'Original authentic product with official manufacturer warranty registered immediately. Seamless experience.'
    },
    {
      name: 'Rahul V.',
      rating: 4,
      date: '02 Nov 2026',
      verified: true,
      title: 'Great purchase, battery & performance are stellar',
      comment: 'Using it actively for over a week now. Everything works smoothly and build quality is top tier.'
    }
  ];

  constructor(
    private api: ApiService,
    private shared: SharedService,
    private cart: CartService,
    private snackBar: MatSnackBar,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      const cached = sessionStorage.getItem('selectedProduct');
      if (cached) {
        this.setProduct(JSON.parse(cached));
      } else {
        this.setProduct(MOCK_PRODUCTS[0]);
      }
    } else {
      this.setProduct(MOCK_PRODUCTS[0]);
    }

    this.productSubscription = this.shared.selectedProduct$.subscribe((product) => {
      if (product) {
        if (this.isBrowser) {
          sessionStorage.setItem('selectedProduct', JSON.stringify(product));
        }
        this.setProduct(product);
      }
    });

    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  private setProduct(product: any) {
    if (!product) return;

    this.selectedProduct = {
      ...product,
      finalPrice:
        product.finalPrice ||
        (product.basePrice - (product.basePrice * (product.discount || 0)) / 100),
      stockStatus:
        product.stock === 0
          ? 'Out of Stock'
          : product.stock > 10
          ? 'In Stock'
          : 'Low Stock',
    };

    // Images & Thumbnails
    if (Array.isArray(product.images) && product.images.length > 0) {
      this.thumbImages = [...product.images];
      this.mainImage = product.images[0];
    } else {
      this.mainImage = product.images?.[0] || '';
      this.thumbImages = [this.mainImage];
    }

    this.checkWishlistStatus();
    this.loadSimilarProducts(product.brand);

    this.setSpecs(
      product?.mobileSpecs?.[0] ||
      product?.clothesSpecs?.[0] ||
      product?.shoesSpecs?.[0] ||
      product?.laptopSpecs?.[0] ||
      {}
    );
  }

  private checkWishlistStatus() {
    if (!this.selectedProduct) return;
    this.shared.wishlistIds$.subscribe((ids) => {
      this.isWishlisted = ids.has(String(this.selectedProduct._id));
    });
  }

  toggleWishlist() {
    if (!this.selectedProduct) return;
    this.isWishlisted = this.shared.toggleWishlist(this.selectedProduct._id);
  }

  private setSpecs(specs: any) {
    if (!specs || typeof specs !== 'object') {
      this.leftSpecs = [];
      this.rightSpecs = [];
      return;
    }

    const thumbs = specs?.thumbnails;
    if (thumbs && typeof thumbs === 'string') {
      const additionalThumbs = thumbs.split(',').map((u) => u.trim()).filter(Boolean);
      additionalThumbs.forEach((t) => {
        if (!this.thumbImages.includes(t)) this.thumbImages.push(t);
      });
    }

    const entries = Object.entries(specs).filter(
      ([key]) => key !== 'thumbnails' && key !== 'images' && key !== '_id'
    );

    this.SpecficationLength = entries.length;

    if (entries.length > 4) {
      const mid = Math.ceil(entries.length / 2);
      this.leftSpecs = entries.slice(0, mid).map(([key, value]) => ({ key, value }));
      this.rightSpecs = entries.slice(mid).map(([key, value]) => ({ key, value }));
    } else {
      this.leftSpecs = entries.map(([key, value]) => ({ key, value }));
      this.rightSpecs = [];
    }
  }

  private loadSimilarProducts(brand: string): void {
    this.api.getAllproducts().subscribe({
      next: (products) => {
        const list = Array.isArray(products) && products.length > 0 ? products : MOCK_PRODUCTS;
        this.similarProducts = list
          .filter((p) => p._id !== this.selectedProduct?._id)
          .slice(0, 4)
          .map((product) => ({
            ...product,
            finalPrice:
              product.finalPrice ||
              (product.basePrice - (product.basePrice * (product.discount || 0)) / 100),
          }));
      },
      error: () => {
        this.similarProducts = MOCK_PRODUCTS
          .filter((p) => p._id !== this.selectedProduct?._id)
          .slice(0, 4)
          .map((p) => ({
            ...p,
            finalPrice: p.basePrice - (p.basePrice * p.discount) / 100,
          }));
      },
    });
  }

  formatValue(val: any): string {
    return val === true ? 'Yes' : val === false ? 'No' : val;
  }

  navigateToProductDetails(product: any): void {
    this.shared.setSelectedProduct(product);
    this.setProduct(product);
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  addToCart(product: any) {
    if (!product) return;
    this.cart.addToCart(product);
    this.cart.triggerUpdate();

    this.snackBar.openFromComponent(CustomSnackbarComponent, {
      data: {
        title: product.productName,
        message: 'added to cart!',
        type: 'success',
      },
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['snackbar-panel'],
    });
  }

  checkDelivery(): void {
    const pin = this.enteredPincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      this.pincodeDeliverable = false;
      this.pincodeMessage = 'Please enter a valid 6-digit Indian PIN code';
      return;
    }
    this.pincodeDeliverable = true;
    this.pincodeMessage = `Express Delivery available to ${pin} by Tomorrow, 11 AM • FREE with Plus`;
  }

  buynow(product: any): void {
    if (!product) return;
    this.cart.addToCart(product);
    this.cart.triggerUpdate();
    if (this.isBrowser) {
      localStorage.setItem('buyNow', JSON.stringify([{
        _id: product._id,
        productName: product.productName,
        brand: product.brand,
        finalPrice: product.finalPrice,
        basePrice: product.basePrice,
        images: product.images,
        quantity: 1
      }]));
    }
    this.router.navigate(['/orders/checkout']);
  }

  // ================= FLIPKART-STYLE ZOOM & MAGNIFIER CONTROLS =================
  onMouseMove(event: MouseEvent, container: HTMLElement): void {
    if (!this.mainImage || !container) return;

    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const halfW = this.lensWidth / 2;
    const halfH = this.lensHeight / 2;

    let posX = x - halfW;
    let posY = y - halfH;

    // Constrain lens inside the main image box
    posX = Math.max(0, Math.min(posX, rect.width - this.lensWidth));
    posY = Math.max(0, Math.min(posY, rect.height - this.lensHeight));

    this.lensLeft = posX;
    this.lensTop = posY;

    // Calculate background percentage (0% to 100%)
    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    this.zoomBgPosition = `${Math.max(0, Math.min(100, xPercent))}% ${Math.max(0, Math.min(100, yPercent))}%`;
  }

  onMouseEnter(): void {
    if (this.mainImage) {
      this.isZoomActive = true;
    }
  }

  onMouseLeave(): void {
    this.isZoomActive = false;
  }

  setActiveImage(img: string): void {
    if (img) {
      this.mainImage = img;
    }
  }

  // Fullscreen Lightbox Zoom Controls
  openLightbox(): void {
    this.isLightboxOpen = true;
    this.lightboxZoomLevel = 1;
  }

  closeLightbox(): void {
    this.isLightboxOpen = false;
    this.lightboxZoomLevel = 1;
  }

  zoomIn(): void {
    if (this.lightboxZoomLevel < 3) {
      this.lightboxZoomLevel = +(this.lightboxZoomLevel + 0.5).toFixed(1);
    }
  }

  zoomOut(): void {
    if (this.lightboxZoomLevel > 1) {
      this.lightboxZoomLevel = +(this.lightboxZoomLevel - 0.5).toFixed(1);
    }
  }

  resetZoom(): void {
    this.lightboxZoomLevel = 1;
  }
}
