import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export interface OrderItem {
  _id: string;
  productName: string;
  brand: string;
  image: string;
  quantity: number;
  finalPrice: number;
  basePrice?: number;
}

export interface OrderRecord {
  orderId: string;
  orderDate: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: string;
  deliverySpeed: string;
  estimatedDelivery: string;
  status: 'Order Confirmed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  trackingNumber: string;
  carrier: string;
  deliveryAgent?: {
    name: string;
    phone: string;
    otp: string;
  };
  deliveryAddress: {
    fullName: string;
    phone: string;
    address: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  trackingSteps: {
    step: string;
    date: string;
    completed: boolean;
    current?: boolean;
    description: string;
  }[];
}

const SEED_ORDERS: OrderRecord[] = [
  {
    orderId: 'OD2026-98471203',
    orderDate: '15 Nov 2026, 09:30 AM',
    items: [
      {
        _id: 'prod-101',
        productName: 'Apple iPhone 16 Pro Max (256 GB) - Desert Titanium',
        brand: 'Apple',
        image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
        quantity: 1,
        finalPrice: 127512,
        basePrice: 144900
      }
    ],
    totalAmount: 127512,
    paymentMethod: 'UPI (Google Pay)',
    deliverySpeed: 'Express 1-Day (SmartStore Plus)',
    estimatedDelivery: 'Today by 2:00 PM',
    status: 'Out for Delivery',
    trackingNumber: 'SMT-EXP-889104',
    carrier: 'SmartStore Express Logistics',
    deliveryAgent: {
      name: 'Murugan K.',
      phone: '+91 98401 23456',
      otp: '4821'
    },
    deliveryAddress: {
      fullName: 'Prasanth Kuppusamy',
      phone: '9876543210',
      address: 'Flat 4B, Emerald Heights, Greenways Road',
      locality: 'Raja Annamalaipuram',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600028'
    },
    trackingSteps: [
      { step: 'Order Placed', date: '15 Nov, 09:30 AM', completed: true, description: 'Order verified and payment authorized' },
      { step: 'Packed & Dispatched', date: '15 Nov, 01:15 PM', completed: true, description: 'Item picked from Chennai Central Fulfillment Center' },
      { step: 'In Transit', date: '16 Nov, 06:00 AM', completed: true, description: 'Arrived at Guindy Delivery Hub' },
      { step: 'Out for Delivery', date: '16 Nov, 09:45 AM', completed: true, current: true, description: 'Courier partner Murugan is out for delivery. Share delivery OTP 4821.' },
      { step: 'Delivered', date: 'Expected by 2:00 PM', completed: false, description: 'Package handed over to recipient' }
    ]
  },
  {
    orderId: 'OD2026-78321948',
    orderDate: '10 Nov 2026, 04:15 PM',
    items: [
      {
        _id: 'prod-105',
        productName: 'Nike Air Zoom Pegasus 41 Road Running Shoes for Men',
        brand: 'Nike',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        quantity: 1,
        finalPrice: 8326,
        basePrice: 11895
      }
    ],
    totalAmount: 8326,
    paymentMethod: 'HDFC Credit Card EMI',
    deliverySpeed: 'Standard Delivery',
    estimatedDelivery: '12 Nov 2026',
    status: 'Delivered',
    trackingNumber: 'FDX-IND-771239',
    carrier: 'FedEx Express',
    deliveryAddress: {
      fullName: 'Prasanth Kuppusamy',
      phone: '9876543210',
      address: 'Flat 4B, Emerald Heights, Greenways Road',
      locality: 'Raja Annamalaipuram',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600028'
    },
    trackingSteps: [
      { step: 'Order Placed', date: '10 Nov, 04:15 PM', completed: true, description: 'Order confirmed' },
      { step: 'Packed', date: '11 Nov, 10:00 AM', completed: true, description: 'Packed securely with tamper-proof seal' },
      { step: 'Shipped', date: '11 Nov, 06:00 PM', completed: true, description: 'In transit via FedEx Surface' },
      { step: 'Out for Delivery', date: '12 Nov, 08:30 AM', completed: true, description: 'Out for delivery' },
      { step: 'Delivered', date: '12 Nov, 11:20 AM', completed: true, current: true, description: 'Delivered to resident at security desk' }
    ]
  }
];

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private isBrowser: boolean;
  private ordersSubject = new BehaviorSubject<OrderRecord[]>([]);
  orders$: Observable<OrderRecord[]> = this.ordersSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.loadOrders();
  }

  private loadOrders(): void {
    if (!this.isBrowser) {
      this.ordersSubject.next(SEED_ORDERS);
      return;
    }

    try {
      const raw = localStorage.getItem('userOrders');
      if (raw) {
        const list: OrderRecord[] = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0) {
          this.ordersSubject.next(list);
          return;
        }
      }
    } catch {}

    // Seed
    this.saveOrders(SEED_ORDERS);
  }

  private saveOrders(list: OrderRecord[]): void {
    this.ordersSubject.next(list);
    if (this.isBrowser) {
      localStorage.setItem('userOrders', JSON.stringify(list));
    }
  }

  getOrders(): OrderRecord[] {
    return this.ordersSubject.value;
  }

  getOrderById(id: string): OrderRecord | undefined {
    return this.ordersSubject.value.find((o) => o.orderId === id);
  }

  createOrder(data: {
    items: OrderItem[];
    totalAmount: number;
    paymentMethod: string;
    deliverySpeed: string;
    address: any;
  }): OrderRecord {
    const randomSuffix = Math.floor(10000000 + Math.random() * 90000000);
    const orderId = 'OD2026-' + randomSuffix;
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + ', ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    const tomorrow = new Date(Date.now() + 86400000);
    const tomorrowStr = tomorrow.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + ' by 11:00 AM';

    const newOrder: OrderRecord = {
      orderId,
      orderDate: dateStr,
      items: data.items,
      totalAmount: data.totalAmount,
      paymentMethod: data.paymentMethod,
      deliverySpeed: data.deliverySpeed,
      estimatedDelivery: tomorrowStr,
      status: 'Order Confirmed',
      trackingNumber: 'SMT-EXP-' + Math.floor(100000 + Math.random() * 900000),
      carrier: 'SmartStore Prime Air Express',
      deliveryAgent: {
        name: 'Karthik S.',
        phone: '+91 98409 ' + Math.floor(10000 + Math.random() * 90000),
        otp: String(Math.floor(1000 + Math.random() * 9000))
      },
      deliveryAddress: {
        fullName: data.address.fullName,
        phone: data.address.phone,
        address: data.address.address,
        locality: data.address.locality,
        city: data.address.city,
        state: data.address.state,
        pincode: data.address.pincode
      },
      trackingSteps: [
        {
          step: 'Order Placed',
          date: dateStr,
          completed: true,
          current: true,
          description: 'Payment authorized and order confirmed'
        },
        {
          step: 'Packed & Dispatched',
          date: 'Expected Today by 06:00 PM',
          completed: false,
          description: 'Package being prepped at regional fulfillment hub'
        },
        {
          step: 'In Transit',
          date: 'Expected Tonight',
          completed: false,
          description: 'Dispatched via air express logistics'
        },
        {
          step: 'Out for Delivery',
          date: tomorrowStr,
          completed: false,
          description: 'Delivery agent will contact with delivery OTP'
        },
        {
          step: 'Delivered',
          date: tomorrowStr,
          completed: false,
          description: 'Package delivered at your doorstep'
        }
      ]
    };

    const list = [newOrder, ...this.ordersSubject.value];
    this.saveOrders(list);

    if (this.isBrowser) {
      sessionStorage.setItem('lastPlacedOrder', JSON.stringify(newOrder));
    }

    return newOrder;
  }

  cancelOrder(orderId: string, reason: string): boolean {
    let list = [...this.ordersSubject.value];
    const idx = list.findIndex((o) => o.orderId === orderId);
    if (idx >= 0) {
      list[idx].status = 'Cancelled';
      list[idx].trackingSteps.push({
        step: 'Order Cancelled',
        date: new Date().toLocaleDateString('en-IN'),
        completed: true,
        current: true,
        description: `Cancelled: ${reason}. Full refund initiated to original payment source.`
      });
      this.saveOrders(list);
      return true;
    }
    return false;
  }

  updateOrderStatus(
    orderId: string,
    newStatus: 'Order Confirmed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled'
  ): boolean {
    const list = [...this.ordersSubject.value];
    const idx = list.findIndex((o) => o.orderId === orderId);
    if (idx >= 0) {
      list[idx].status = newStatus;
      const todayStr = new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });

      if (newStatus === 'Shipped') {
        list[idx].trackingSteps.forEach((s) => {
          if (s.step === 'Order Placed' || s.step === 'Packed & Dispatched' || s.step === 'In Transit') {
            s.completed = true;
            s.current = s.step === 'In Transit';
          }
        });
      } else if (newStatus === 'Out for Delivery') {
        list[idx].trackingSteps.forEach((s) => {
          if (s.step !== 'Delivered') {
            s.completed = true;
          }
          s.current = s.step === 'Out for Delivery';
        });
      } else if (newStatus === 'Delivered') {
        list[idx].trackingSteps.forEach((s) => {
          s.completed = true;
          s.current = s.step === 'Delivered';
        });
      } else if (newStatus === 'Cancelled') {
        list[idx].trackingSteps.push({
          step: 'Order Cancelled by Admin',
          date: todayStr,
          completed: true,
          current: true,
          description: 'Cancelled via Admin Portal. Refund processed to source account.'
        });
      }

      this.saveOrders(list);
      return true;
    }
    return false;
  }
}
