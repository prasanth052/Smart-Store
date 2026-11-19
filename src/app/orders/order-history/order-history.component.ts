import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OrderRecord, OrderService } from '../../core/order.service';
import { CartService } from '../../core/cart.service';

@Component({
  selector: 'app-order-history',
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.scss'],
})
export class OrderHistoryComponent implements OnInit {
  orders: OrderRecord[] = [];
  filteredOrders: OrderRecord[] = [];
  selectedFilter: 'all' | 'active' | 'delivered' | 'cancelled' = 'all';

  // Tracking expansion tracking per orderId
  expandedTrackingIds = new Set<string>();

  // Cancellation Modal
  cancellingOrder: OrderRecord | null = null;
  cancelReason: string = 'Found a better price elsewhere';
  cancelReasons: string[] = [
    'Found a better price elsewhere',
    'Delivery is taking longer than expected',
    'Placed order by mistake',
    'Need to change delivery address or phone',
    'Changed my mind'
  ];

  // Invoice Modal
  invoiceOrder: OrderRecord | null = null;

  constructor(
    private orderService: OrderService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.orderService.orders$.subscribe((list) => {
      this.orders = list;
      this.applyFilter();
      // Auto expand first order's tracking
      if (this.orders.length > 0) {
        this.expandedTrackingIds.add(this.orders[0].orderId);
      }
    });
  }

  setFilter(filter: 'all' | 'active' | 'delivered' | 'cancelled'): void {
    this.selectedFilter = filter;
    this.applyFilter();
  }

  applyFilter(): void {
    if (this.selectedFilter === 'all') {
      this.filteredOrders = [...this.orders];
    } else if (this.selectedFilter === 'active') {
      this.filteredOrders = this.orders.filter(
        (o) => o.status === 'Order Confirmed' || o.status === 'Shipped' || o.status === 'Out for Delivery'
      );
    } else if (this.selectedFilter === 'delivered') {
      this.filteredOrders = this.orders.filter((o) => o.status === 'Delivered');
    } else if (this.selectedFilter === 'cancelled') {
      this.filteredOrders = this.orders.filter((o) => o.status === 'Cancelled');
    }
  }

  toggleTracking(orderId: string): void {
    if (this.expandedTrackingIds.has(orderId)) {
      this.expandedTrackingIds.delete(orderId);
    } else {
      this.expandedTrackingIds.add(orderId);
    }
  }

  isTrackingExpanded(orderId: string): boolean {
    return this.expandedTrackingIds.has(orderId);
  }

  openCancelModal(order: OrderRecord, e: Event): void {
    e.stopPropagation();
    this.cancellingOrder = order;
  }

  closeCancelModal(): void {
    this.cancellingOrder = null;
  }

  confirmCancellation(): void {
    if (!this.cancellingOrder) return;
    this.orderService.cancelOrder(this.cancellingOrder.orderId, this.cancelReason);
    this.cancellingOrder = null;
  }

  viewInvoice(order: OrderRecord, e: Event): void {
    e.stopPropagation();
    this.invoiceOrder = order;
  }

  closeInvoice(): void {
    this.invoiceOrder = null;
  }

  printInvoice(): void {
    window.print();
  }

  buyAgain(item: any): void {
    this.cartService.addToCart({
      _id: item._id,
      productName: item.productName,
      brand: item.brand,
      basePrice: item.basePrice || item.finalPrice,
      discount: 0,
      finalPrice: item.finalPrice,
      images: [item.image],
      quantity: 1
    });
    this.router.navigate(['/newcart']);
  }
}
