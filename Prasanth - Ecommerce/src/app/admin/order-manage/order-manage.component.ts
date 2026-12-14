import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { OrderService, OrderRecord } from '../../core/order.service';

@Component({
  selector: 'app-order-manage',
  templateUrl: './order-manage.component.html',
  styleUrls: ['./order-manage.component.scss'],
})
export class OrderManageComponent implements OnInit {
  isBrowser: boolean;
  allOrders: OrderRecord[] = [];
  filteredOrders: OrderRecord[] = [];

  currentFilter: 'all' | 'active' | 'delivered' | 'cancelled' = 'all';
  searchQuery: string = '';

  // Order Details Modal
  selectedOrder: OrderRecord | null = null;

  constructor(
    private orderService: OrderService,
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    // Check query params for initial filter
    this.route.queryParams.subscribe((params) => {
      if (params['filter']) {
        this.currentFilter = params['filter'] as any;
      }
    });

    this.orderService.orders$.subscribe((orders) => {
      this.allOrders = orders || [];
      this.applyFilter();
    });
  }

  setFilter(filter: 'all' | 'active' | 'delivered' | 'cancelled'): void {
    this.currentFilter = filter;
    this.applyFilter();
  }

  applyFilter(): void {
    let list = [...this.allOrders];

    if (this.currentFilter === 'active') {
      list = list.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled');
    } else if (this.currentFilter === 'delivered') {
      list = list.filter((o) => o.status === 'Delivered');
    } else if (this.currentFilter === 'cancelled') {
      list = list.filter((o) => o.status === 'Cancelled');
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      list = list.filter(
        (o) =>
          o.orderId.toLowerCase().includes(q) ||
          o.deliveryAddress?.fullName?.toLowerCase().includes(q) ||
          o.deliveryAddress?.phone?.includes(q) ||
          o.deliveryAddress?.city?.toLowerCase().includes(q) ||
          o.paymentMethod?.toLowerCase().includes(q) ||
          o.trackingNumber?.toLowerCase().includes(q)
      );
    }

    this.filteredOrders = list;
  }

  updateStatus(order: OrderRecord, newStatus: any): void {
    const success = this.orderService.updateOrderStatus(order.orderId, newStatus);
    if (success) {
      order.status = newStatus;
      this.applyFilter();
      alert(`Order #${order.orderId} status updated to "${newStatus}"!`);
    }
  }

  openOrderDetails(order: OrderRecord): void {
    this.selectedOrder = order;
  }

  closeOrderDetails(): void {
    this.selectedOrder = null;
  }

  printInvoice(): void {
    if (this.isBrowser) {
      window.print();
    }
  }

  // Summary counts
  get totalOrdersCount(): number {
    return this.allOrders.length;
  }

  get activeOrdersCount(): number {
    return this.allOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
  }

  get deliveredOrdersCount(): number {
    return this.allOrders.filter((o) => o.status === 'Delivered').length;
  }

  get totalOrdersRevenue(): number {
    return this.allOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  }
}
