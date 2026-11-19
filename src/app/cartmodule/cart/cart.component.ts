import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CartService } from '../../core/cart.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements OnInit {
  cart: any[] = [];
  groupedCart: any[] = [];
  savedForLater: any[] = [];
  totalItems = 0;
  totalAmount = 0;
  cartCount = 0;
  isLoading = false;

  constructor(
    private cartService: CartService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // live cart count (header)
    this.cartService.cartCount$.subscribe((count: number) => {
      this.cartCount = count;
    });

    this.loadCartFromStorage();
    this.loadSavedForLater();

    // when other components call triggerUpdate()
    this.cartService.updateTrigger$.subscribe(() => {
      this.loadCartFromStorage();
    });
  }

  loadCartFromStorage(): void {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    this.cart = Array.isArray(cart) ? cart : [];
    this.groupCartItems();
    this.calculateTotals();
  }

  loadSavedForLater(): void {
    try {
      const saved = JSON.parse(localStorage.getItem('savedForLater') || '[]');
      this.savedForLater = Array.isArray(saved) ? saved : [];
    } catch {
      this.savedForLater = [];
    }
  }

  private persistSavedForLater(): void {
    localStorage.setItem('savedForLater', JSON.stringify(this.savedForLater));
  }

  // group by _id
  groupCartItems(): void {
    const map = new Map<string, any>();

    this.cart.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const key = item._id;
      if (!key) return;

      if (map.has(key)) {
        const existing = map.get(key);
        existing.quantity = (existing.quantity || 0) + (item.quantity || 1);
      } else {
        map.set(key, { ...item, quantity: item.quantity || 1 });
      }
    });

    this.groupedCart = Array.from(map.values());
  }

  increaseQty(item: any): void {
    if (item.stock && item.quantity >= item.stock) return;
    item.quantity += 1;
    this.syncGroupedToCart();
  }

  decreaseQty(item: any): void {
    if (item.quantity > 1) {
      item.quantity -= 1;
      this.syncGroupedToCart();
    }
  }

  removeItem(item: any): void {
    this.groupedCart = this.groupedCart.filter(i => i._id !== item._id);
    this.syncGroupedToCart();
  }

  // Keep storage and service in sync
  syncGroupedToCart(): void {
    this.cart = this.groupedCart.map(i => ({ ...i }));
    this.cartService.updateCart(this.cart);
    this.calculateTotals();
  }

  calculateTotals(): void {
    this.totalItems = this.groupedCart
      .reduce((sum, item) => sum + (item.quantity || 0), 0);

    this.totalAmount = this.groupedCart
      .reduce((sum, item) => sum + (item.finalPrice * (item.quantity || 1)), 0);

    this.cartService.setCartCount(this.totalItems); // keep header in sync
  }

  saveForLater(item: any): void {
    if (!this.savedForLater.some(i => i._id === item._id)) {
      this.savedForLater.push({ ...item });
      this.persistSavedForLater();
    }
    this.removeItem(item);
    this.snackBar.open(`${item.productName} saved for later`, 'OK', { duration: 2500 });
  }

  moveToCart(item: any): void {
    this.savedForLater = this.savedForLater.filter(i => i._id !== item._id);
    this.persistSavedForLater();

    const existing = this.groupedCart.find(i => i._id === item._id);
    if (existing) {
      existing.quantity = (existing.quantity || 0) + (item.quantity || 1);
    } else {
      this.groupedCart.push({ ...item, quantity: item.quantity || 1 });
    }
    this.syncGroupedToCart();
    this.snackBar.open(`${item.productName} moved to cart`, 'OK', { duration: 2500 });
  }

  removeSaved(item: any): void {
    this.savedForLater = this.savedForLater.filter(i => i._id !== item._id);
    this.persistSavedForLater();
  }

  goShopping(): void {
    this.router.navigate(['/products']);
  }

  checkout(): void {
    if (this.groupedCart.length === 0) return;

    const outOfStock = this.groupedCart.filter(
      item => typeof item.stock === 'number' && item.stock < (item.quantity || 1)
    );
    if (outOfStock.length > 0) {
      this.snackBar.open(
        `Not enough stock for: ${outOfStock.map(i => i.productName).join(', ')}`,
        'OK',
        { duration: 4000 }
      );
      return;
    }

    localStorage.setItem('buyNow', JSON.stringify(this.groupedCart));
    this.router.navigate(['/orders/checkout']);
  }
}
