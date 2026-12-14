import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { SharedService } from './../../shared/services/shared.service';
import { Component, Inject, Input, OnInit, PLATFORM_ID } from '@angular/core';
import { filter } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { CartService } from '../../core/cart.service';
import { AddressService } from '../../core/address.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  @Input() admin: boolean = false;

  hideNavbar = false;
  secondnavbar = false;
  cartCount = 0;
  wishlistCount = 0;
  isBrowser: boolean;

  searchValue: string = '';
  isSearchFocused: boolean = false;
  selectedSearchCategory: string = 'All';

  // Delivery location
  currentCity: string = 'Chennai';
  currentPincode: string = '600028';
  showLocationModal: boolean = false;
  tempPincode: string = '';
  pincodeError: string = '';

  // Theme
  isDarkMode: boolean = false;

  // Search categories
  searchCategories: string[] = [
    'All',
    'Mobiles',
    'Electronics',
    'Fashion',
    'Home & Kitchen',
    'Audio'
  ];

  // User Account Details Modal State
  showAccountModal: boolean = false;
  isEditingProfile: boolean = false;
  userProfile = {
    fullName: 'Prasanth Kuppusamy',
    email: 'prasanth.kuppusamy@smartstore.in',
    phone: '+91 98765 43210',
    memberSince: 'January 2024',
    tier: 'SmartStore Plus VIP',
    defaultCity: 'Chennai',
    defaultPincode: '600028',
    ordersCount: 3,
    savedAddressesCount: 2
  };
  tempProfile: any = {};

  // Trending searches
  trendingKeywords: string[] = [
    'iPhone 16 Pro',
    'Sony Headphones',
    'Nike Pegasus',
    'OLED TV',
    'Air Fryer',
    'Levi\'s Jeans'
  ];

  // Nav categories
  navCategories = [
    { name: 'Super Deals', icon: '⚡', isHot: true },
    { name: 'Mobiles', icon: '📱' },
    { name: 'Electronics', icon: '💻' },
    { name: 'Fashion', icon: '👗' },
    { name: 'Home & Kitchen', icon: '🏠' },
    { name: 'Audio', icon: '🎧' },
    { name: 'SmartStore Plus', icon: '✨', isGold: true }
  ];

  activeCategory: string = '';

  constructor(
    private SharedService: SharedService,
    private router: Router,
    private route: ActivatedRoute,
    private cartService: CartService,
    private addressService: AddressService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    this.cartService.cartCount$.subscribe((count) => {
      this.cartCount = count;
    });

    this.SharedService.selectedCategory$.subscribe((cat) => {
      this.activeCategory = cat || '';
    });

    if (this.isBrowser) {
      this.updateWishlistCount();
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'dark') {
        this.isDarkMode = true;
        document.documentElement.classList.add('dark');
      }
      const savedPin = localStorage.getItem('userPincode');
      if (savedPin) this.currentPincode = savedPin;
      const savedCity = localStorage.getItem('userCity');
      if (savedCity) this.currentCity = savedCity;
    }

    this.SharedService.wishlistIds$.subscribe((ids) => {
      this.wishlistCount = ids.size;
    });

    this.SharedService.isWishlistActive$.subscribe((active) => {
      this.isWishlistActive = active;
    });

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        const childRoute = this.getDeepestChild(this.route);
        this.hideNavbar = childRoute.snapshot.data['hideNavbar'] ?? false;
        this.secondnavbar = childRoute.snapshot.data['secondnavbar'] || false;
        if (this.isBrowser) {
          this.updateWishlistCount();
        }
      });
  }

  private getDeepestChild(route: ActivatedRoute): ActivatedRoute {
    let current = route;
    while (current.firstChild) {
      current = current.firstChild;
    }
    return current;
  }

  updateWishlistCount() {
    if (!this.isBrowser) return;
    try {
      let raw = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (!Array.isArray(raw) || raw.length === 0) {
        raw = ['prod-101', 'prod-102', 'prod-105', 'prod-107'];
        localStorage.setItem('wishlist', JSON.stringify(raw));
      }
      this.wishlistCount = raw.length;
    } catch {
      this.wishlistCount = 4;
    }
  }

  openAccountModal() {
    this.showAccountModal = true;
    this.isEditingProfile = false;
    if (this.isBrowser) {
      const saved = localStorage.getItem('user_profile');
      if (saved) {
        try { Object.assign(this.userProfile, JSON.parse(saved)); } catch {}
      }
    }
  }

  closeAccountModal() {
    this.showAccountModal = false;
    this.isEditingProfile = false;
  }

  startEditProfile() {
    this.tempProfile = { ...this.userProfile };
    this.isEditingProfile = true;
  }

  saveProfile() {
    Object.assign(this.userProfile, this.tempProfile);
    if (this.isBrowser) {
      localStorage.setItem('user_profile', JSON.stringify(this.userProfile));
    }
    this.isEditingProfile = false;
    alert('Account details updated successfully!');
  }

  onSearch(e: any) {
    this.searchValue = e.target.value;
    this.SharedService.Search(this.searchValue);
  }

  Searchbtn() {
    this.SharedService.Search(this.searchValue);
    this.isSearchFocused = false;
    if (this.router.url !== '/' && !this.router.url.startsWith('/products')) {
      this.router.navigate(['/products']);
    }
  }

  quickSearch(keyword: string) {
    this.searchValue = keyword;
    this.SharedService.Search(keyword);
    this.isSearchFocused = false;
    if (this.router.url !== '/' && !this.router.url.startsWith('/products')) {
      this.router.navigate(['/products']);
    }
  }

  clearSearch() {
    this.searchValue = '';
    this.SharedService.Search('');
  }

  selectCategory(categoryName: string) {
    const filterVal = (categoryName === 'Super Deals' || categoryName === 'SmartStore Plus') ? '' : categoryName;
    this.SharedService.setCategory(filterVal);
    if (this.router.url !== '/' && !this.router.url.startsWith('/products')) {
      this.router.navigate(['/products']);
    }
  }

  isWishlistActive: boolean = false;
  toggleWishlistFilter() {
    this.SharedService.setWishlistFilter(!this.isWishlistActive);
    if (this.router.url !== '/' && !this.router.url.startsWith('/products')) {
      this.router.navigate(['/products']);
    }
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    if (!this.isBrowser) return;

    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  toggleSidenav() {
    this.SharedService.toggle();
  }

  openLocationModal() {
    this.tempPincode = this.currentPincode;
    this.pincodeError = '';
    this.showLocationModal = true;
  }

  closeLocationModal() {
    this.showLocationModal = false;
  }

  saveLocation() {
    const pin = this.tempPincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      this.pincodeError = 'Please enter a valid 6-digit Indian PIN code';
      return;
    }
    this.currentPincode = pin;
    const lookup = this.addressService.lookupPincode(pin);
    if (lookup) {
      this.currentCity = lookup.city;
    } else if (pin.startsWith('60')) {
      this.currentCity = 'Chennai';
    } else {
      this.currentCity = 'Your Area';
    }

    if (this.isBrowser) {
      localStorage.setItem('userPincode', this.currentPincode);
      localStorage.setItem('userCity', this.currentCity);
    }
    this.showLocationModal = false;
  }
}
