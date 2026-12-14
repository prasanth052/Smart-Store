import { SharedService } from './../../shared/services/shared.service';
import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit {
  @Input() admin: boolean = false;
  isSidenavOpen = false;

  // Filter state
  activeCategory: string = '';
  selectedDiscounts: number[] = [];
  selectedPrice: any[] = [];
  selectedRating: number = 0;
  isAssuredOnly: boolean = false;

  categories = [
    { name: 'All Categories', key: '' },
    { name: 'Mobiles', key: 'Mobiles' },
    { name: 'Electronics', key: 'Electronics' },
    { name: 'Fashion', key: 'Fashion' },
    { name: 'Home & Kitchen', key: 'Home & Kitchen' },
    { name: 'Audio', key: 'Audio' }
  ];

  discountOptions = [10, 25, 50, 70];

  priceOptions = [
    { min: 0, max: 499 },
    { min: 500, max: 999 },
    { min: 1000, max: 1999 },
    { min: 2000, max: 10000 },
    { min: 10000, max: Infinity }
  ];

  adminMenus = [
    {
      key: 'ecommerce',
      label: 'Products',
      icon: 'inventory_2',
      items: [
        { label: 'All Products', link: '/admin/prodctmanage' },
        { label: 'Add Product', link: '/admin/productadd' }
      ]
    },
    {
      key: 'category',
      label: 'Category',
      icon: 'category',
      items: [{ label: 'List Categories', link: '/admin/Catglist' }]
    },
    {
      key: 'order',
      label: 'Orders',
      icon: 'receipt_long',
      items: [{ label: 'All Orders', link: '/admin/adminordermanage' }]
    },
    {
      key: 'user',
      label: 'Users & Roles',
      icon: 'people',
      items: [
        { label: 'All Users', link: '/users' },
        { label: 'Roles & Permissions', link: '/roles' }
      ]
    }
  ];

  activeSubmenu: string | null = 'ecommerce';

  constructor(
    private SharedService: SharedService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.SharedService.sidenavOpen$.subscribe((isOpen) => {
      this.isSidenavOpen = isOpen;
    });

    this.SharedService.selectedCategory$.subscribe((cat) => {
      this.activeCategory = cat || '';
    });
  }

  toggleSubmenu(menu: string) {
    this.activeSubmenu = this.activeSubmenu === menu ? null : menu;
  }

  selectCategory(categoryKey: string) {
    this.activeCategory = categoryKey;
    this.SharedService.setCategory(categoryKey);
  }

  toggleDiscount(value: number) {
    const index = this.selectedDiscounts.indexOf(value);
    if (index > -1) {
      this.selectedDiscounts.splice(index, 1);
    } else {
      this.selectedDiscounts.push(value);
    }
    this.applyCurrentFilters();
  }

  togglePrice(range: { min: number; max: number }) {
    const index = this.selectedPrice.findIndex(
      (p) => p.min === range.min && p.max === range.max
    );
    if (index > -1) {
      this.selectedPrice.splice(index, 1);
    } else {
      this.selectedPrice.push(range);
    }
    this.applyCurrentFilters();
  }

  setRating(rating: number) {
    this.selectedRating = this.selectedRating === rating ? 0 : rating;
    this.applyCurrentFilters();
  }

  toggleAssured() {
    this.isAssuredOnly = !this.isAssuredOnly;
    this.applyCurrentFilters();
  }

  clearAllFilters() {
    this.activeCategory = '';
    this.selectedDiscounts = [];
    this.selectedPrice = [];
    this.selectedRating = 0;
    this.isAssuredOnly = false;
    this.SharedService.clearAllFilters();
  }

  hasActiveFilters(): boolean {
    return (
      this.activeCategory !== '' ||
      this.selectedDiscounts.length > 0 ||
      this.selectedPrice.length > 0 ||
      this.selectedRating > 0 ||
      this.isAssuredOnly
    );
  }

  private applyCurrentFilters() {
    this.SharedService.applyFilter(
      this.selectedDiscounts,
      this.selectedPrice,
      this.selectedRating,
      this.isAssuredOnly
    );
  }

  getPriceLabel(index: number): string {
    const range = this.priceOptions[index];
    if (range.max === Infinity) {
      return `₹${range.min.toLocaleString()} & Above`;
    } else if (range.min === 0) {
      return `Under ₹${range.max.toLocaleString()}`;
    } else {
      return `₹${range.min.toLocaleString()} – ₹${range.max.toLocaleString()}`;
    }
  }
}
