import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { OrderRecord, OrderService } from '../../core/order.service';

@Component({
  selector: 'app-order-success',
  templateUrl: './order-success.component.html',
  styleUrls: ['./order-success.component.scss'],
})
export class OrderSuccessComponent implements OnInit {
  isBrowser: boolean;
  order: OrderRecord | null = null;

  constructor(
    private orderService: OrderService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      const raw = sessionStorage.getItem('lastPlacedOrder');
      if (raw) {
        try {
          this.order = JSON.parse(raw);
        } catch {}
      }
    }

    if (!this.order) {
      const orders = this.orderService.getOrders();
      this.order = orders.length > 0 ? orders[0] : null;
    }
  }

  trackOrder(): void {
    this.router.navigate(['/orders']);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }
}
