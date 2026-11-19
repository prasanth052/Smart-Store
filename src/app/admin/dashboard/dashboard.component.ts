import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { OrderService, OrderRecord } from '../../core/order.service';
import { ProductService } from '../../core/product.service';
import { MOCK_PRODUCTS } from '../../core/mock-products';

interface StatCard {
  key: string;
  label: string;
  value: string;
  subValue: string;
  change: string;
  isPositive: boolean;
  icon: string;
  color: string;
  badge: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  isBrowser: boolean;
  selectedTimeframe: 'today' | 'week' | 'month' | 'year' = 'month';

  // Active drilldown modal (null if closed)
  activeDetailModal: 'revenue' | 'profit' | 'orders' | 'active-orders' | 'stock' | 'low-stock' | null = null;

  // Recent Orders for Dashboard Table
  recentOrders: OrderRecord[] = [];

  // Low stock products
  lowStockItems: any[] = [];

  // Chart options
  public lineChartOptions!: any;
  public donutChartOptions!: any;
  public barChartOptions!: any;
  public heatmapChartOptions!: any;

  // 6 Core 2026 Admin KPI Stat Cards
  stats: StatCard[] = [
    {
      key: 'revenue',
      label: 'Gross Revenue',
      value: '₹28,45,600',
      subValue: '1,482 Orders placed',
      change: '+18.4% vs last mo',
      isPositive: true,
      icon: 'fa-solid fa-indian-rupee-sign',
      color: 'from-amber-500 to-yellow-400',
      badge: 'FINANCIAL'
    },
    {
      key: 'profit',
      label: 'Net Profit & Margin',
      value: '₹7,12,400',
      subValue: '25.04% Net Margin',
      change: '+24.2% vs last mo',
      isPositive: true,
      icon: 'fa-solid fa-arrow-trend-up',
      color: 'from-emerald-500 to-teal-400',
      badge: 'HIGH MARGIN'
    },
    {
      key: 'orders',
      label: 'Total Orders',
      value: '1,482',
      subValue: '91.8% Delivery success',
      change: '+12.5% this week',
      isPositive: true,
      icon: 'fa-solid fa-bag-shopping',
      color: 'from-blue-500 to-cyan-400',
      badge: 'VOLUME'
    },
    {
      key: 'active-orders',
      label: 'Active Shipments',
      value: '38 Active',
      subValue: '14 Out for Delivery',
      change: 'Needs Dispatch: 6',
      isPositive: true,
      icon: 'fa-solid fa-truck-fast',
      color: 'from-purple-500 to-indigo-400',
      badge: 'IN-FLIGHT'
    },
    {
      key: 'stock',
      label: 'Inventory Asset',
      value: '18,420 Units',
      subValue: 'Valued at ₹42.8 Lakhs',
      change: 'Healthy Turnover',
      isPositive: true,
      icon: 'fa-solid fa-warehouse',
      color: 'from-violet-500 to-fuchsia-400',
      badge: 'WAREHOUSE'
    },
    {
      key: 'low-stock',
      label: 'Critical Stock Alert',
      value: '4 Items',
      subValue: '< 10 units in stock',
      change: 'Action Required',
      isPositive: false,
      icon: 'fa-solid fa-triangle-exclamation',
      color: 'from-rose-500 to-red-400',
      badge: 'RESTOCK'
    }
  ];

  // Profit Breakdown Details for Modal
  profitBreakdown = {
    grossRevenue: 2845600,
    costOfGoods: 2048900,
    grossProfit: 796700,
    shippingAndPackaging: 54300,
    platformOperations: 30000,
    netProfit: 712400,
    netMarginPercent: 25.04,
    topProfitableProducts: [
      { name: 'Apple iPhone 16 Pro Max 256GB', cost: 105172, sell: 127512, profit: 22340, margin: 17.5, unitsSold: 42 },
      { name: 'Sony WH-1000XM5 Wireless Headphones', cost: 18900, sell: 26990, profit: 8090, margin: 30.0, unitsSold: 88 },
      { name: 'Apple MacBook Air M3 15-inch', cost: 102000, sell: 124990, profit: 22990, margin: 18.4, unitsSold: 26 },
      { name: 'Nike Pegasus 41 Road Running Shoes', cost: 6800, sell: 10395, profit: 3595, margin: 34.6, unitsSold: 115 },
      { name: 'Levi\'s Men\'s 511 Slim Fit Stretch Jeans', cost: 1200, sell: 2159, profit: 959, margin: 44.4, unitsSold: 164 }
    ]
  };

  // Payment Breakdown Details for Modal
  paymentBreakdown = [
    { method: 'UPI (GPay / PhonePe / Paytm / QR)', percentage: 58, amount: 1650448, count: 860, color: 'bg-emerald-500' },
    { method: 'Credit & Debit Cards (Visa / MC / RuPay)', percentage: 24, amount: 682944, count: 355, color: 'bg-blue-500' },
    { method: 'Cash on Delivery (COD Verified)', percentage: 12, amount: 341472, count: 178, color: 'bg-amber-500' },
    { method: 'SmartStore Pay Later / 0% EMI', percentage: 6, amount: 170736, count: 89, color: 'bg-purple-500' }
  ];

  constructor(
    private router: Router,
    private orderService: OrderService,
    private productService: ProductService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.loadOrders();
    this.loadLowStockItems();
    this.initChartOptions();
  }

  private loadOrders(): void {
    this.orderService.orders$.subscribe((orders) => {
      this.recentOrders = (orders || []).slice(0, 5);
    });
  }

  private loadLowStockItems(): void {
    this.productService.products$.subscribe((products) => {
      this.lowStockItems = (products || []).filter((p) => (p.stock || 0) < 15).slice(0, 6);
    });
  }

  // Drilldown Modal handlers
  openCardDetails(key: string): void {
    if (key === 'orders' || key === 'active-orders') {
      this.activeDetailModal = key as any;
    } else if (key === 'profit' || key === 'revenue' || key === 'stock' || key === 'low-stock') {
      this.activeDetailModal = key as any;
    }
  }

  closeDetailModal(): void {
    this.activeDetailModal = null;
  }

  // Quick navigation helpers from cards/modals
  navigateToOrders(statusFilter?: string): void {
    this.closeDetailModal();
    this.router.navigate(['/admin/adminordermanage'], {
      queryParams: statusFilter ? { filter: statusFilter } : {}
    });
  }

  navigateToStock(): void {
    this.closeDetailModal();
    this.router.navigate(['/admin/stockcheck']);
  }

  navigateToProducts(): void {
    this.closeDetailModal();
    this.router.navigate(['/admin/prodctmanage']);
  }

  // 1-Click Restock from Low Stock Modal
  quickRestock(item: any, quantity: number = 50): void {
    this.productService.restockProduct(item._id, quantity);
    alert(`Successfully restocked ${quantity} units for ${item.productName}!`);
  }

  // Initialize ApexCharts Options
  private initChartOptions(): void {
    // 1. Dual Area Chart: Revenue vs Net Profit
    this.lineChartOptions = {
      series: [
        {
          name: 'Gross Revenue (₹ Lakhs)',
          data: [14.2, 18.5, 21.0, 19.4, 24.8, 28.4]
        },
        {
          name: 'Net Profit (₹ Lakhs)',
          data: [3.4, 4.6, 5.2, 4.9, 6.1, 7.1]
        }
      ],
      chart: {
        type: 'area',
        height: 310,
        toolbar: { show: false },
        background: 'transparent'
      },
      colors: ['#F59E0B', '#10B981'],
      stroke: { curve: 'smooth', width: 2.5 },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.45,
          opacityTo: 0.05,
          stops: [0, 90, 100]
        }
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov 2026'],
        labels: { style: { colors: '#94A3B8' } },
        axisBorder: { show: false }
      },
      yaxis: {
        labels: {
          style: { colors: '#94A3B8' },
          formatter: (val: number) => `₹${val}L`
        }
      },
      grid: {
        borderColor: '#334155',
        strokeDashArray: 4
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        labels: { colors: '#E2E8F0' }
      },
      theme: { mode: 'dark' }
    };

    // 2. Order Status Donut Chart
    this.donutChartOptions = {
      series: [1340, 62, 42, 38],
      chart: {
        type: 'donut',
        height: 290,
        background: 'transparent'
      },
      labels: ['Delivered', 'Shipped', 'Out for Delivery', 'Cancelled'],
      colors: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'],
      legend: {
        position: 'bottom',
        labels: { colors: '#E2E8F0' }
      },
      dataLabels: { enabled: true },
      stroke: { width: 0 },
      plotOptions: {
        pie: {
          donut: {
            size: '72%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total Orders',
                color: '#E2E8F0',
                formatter: () => '1,482'
              }
            }
          }
        }
      },
      theme: { mode: 'dark' }
    };

    // 3. Category Sales & Profit Bar Chart
    this.barChartOptions = {
      series: [
        {
          name: 'Revenue (₹)',
          data: [1240000, 680000, 390000, 310000, 225600]
        },
        {
          name: 'Net Profit (₹)',
          data: [223000, 156000, 128000, 114000, 91400]
        }
      ],
      chart: {
        type: 'bar',
        height: 290,
        toolbar: { show: false },
        background: 'transparent'
      },
      colors: ['#F59E0B', '#10B981'],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '55%',
          borderRadius: 4
        }
      },
      dataLabels: { enabled: false },
      stroke: { show: true, width: 2, colors: ['transparent'] },
      xaxis: {
        categories: ['Mobiles', 'Electronics', 'Audio', 'Fashion', 'Home'],
        labels: { style: { colors: '#94A3B8' } },
        axisBorder: { show: false }
      },
      yaxis: {
        labels: {
          style: { colors: '#94A3B8' },
          formatter: (val: number) => `₹${Math.round(val / 1000)}k`
        }
      },
      grid: {
        borderColor: '#334155',
        strokeDashArray: 4
      },
      legend: {
        position: 'top',
        labels: { colors: '#E2E8F0' }
      },
      theme: { mode: 'dark' }
    };

    // 4. Hourly Peak Traffic & Orders Heatmap
    this.heatmapChartOptions = {
      series: [
        { name: 'Mon', data: [12, 18, 45, 62, 78, 54, 38] },
        { name: 'Wed', data: [15, 24, 52, 71, 92, 63, 41] },
        { name: 'Fri', data: [22, 35, 68, 88, 112, 85, 59] },
        { name: 'Sun', data: [31, 48, 82, 105, 128, 96, 68] }
      ],
      chart: {
        type: 'heatmap',
        height: 260,
        toolbar: { show: false },
        background: 'transparent'
      },
      plotOptions: {
        heatmap: {
          shadeIntensity: 0.5,
          radius: 6,
          useWarmShades: false,
          colorScale: {
            ranges: [
              { from: 0, to: 30, color: '#1E293B', name: 'Low' },
              { from: 31, to: 65, color: '#D97706', name: 'Moderate' },
              { from: 66, to: 130, color: '#F59E0B', name: 'Peak' }
            ]
          }
        }
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: ['9 AM', '12 PM', '3 PM', '6 PM', '8 PM', '10 PM', '12 AM'],
        labels: { style: { colors: '#94A3B8' } }
      },
      theme: { mode: 'dark' }
    };
  }
}
