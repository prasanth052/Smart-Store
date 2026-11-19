import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { AddressService, UserAddress } from '../../core/address.service';
import { CartService } from '../../core/cart.service';
import { OrderService } from '../../core/order.service';
import { MOCK_PRODUCTS } from '../../core/mock-products';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss'],
})
export class CheckoutComponent implements OnInit {
  isBrowser: boolean;

  // Steps
  currentStep: number = 1; // 1: Address, 2: Review, 3: Payment

  // Addresses
  addresses: UserAddress[] = [];
  selectedAddress: UserAddress | null = null;
  isAddingNewAddress: boolean = false;
  newAddressModel = {
    fullName: '',
    phone: '',
    pincode: '',
    locality: '',
    address: '',
    city: 'Chennai',
    state: 'Tamil Nadu',
    landmark: '',
    alternatePhone: '',
    type: 'Home' as 'Home' | 'Work',
    isDefault: false
  };

  // Cart / Checkout Items
  checkoutItems: any[] = [];
  totalItems: number = 0;
  itemsTotal: number = 0;
  deliveryFee: number = 0;
  cashbackDiscount: number = 500;
  couponDiscount: number = 0;
  grandTotal: number = 0;

  // Delivery Speed
  selectedDeliverySpeed: string = 'express'; // 'express' | 'same-day' | 'standard'

  // Payment Selection
  selectedPaymentMethod: 'upi' | 'card' | 'netbanking' | 'cod' | 'emi' = 'upi';

  // UPI Form
  upiMethod: 'apps' | 'id' | 'qr' = 'apps';
  selectedUpiApp: string = 'Google Pay';
  upiId: string = 'prasanth@okhdfcbank';
  isUpiVerified: boolean = true;

  // Card Form
  cardDetails = {
    number: '4532 •••• •••• 8912',
    name: 'PRASANTH KUPPUSAMY',
    expiry: '08/29',
    cvv: '821',
    saveCard: true
  };

  // Net Banking
  selectedBank: string = 'HDFC Bank';
  popularBanks = ['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'Punjab National Bank'];

  // COD
  codCaptcha: string = '7429';
  enteredCodCaptcha: string = '';
  codError: string = '';

  // Coupons
  enteredCoupon: string = 'SMART2026';
  couponApplied: boolean = false;
  couponMessage: string = '';

  // Order Placement state
  isProcessingPayment: boolean = false;
  processingMessage: string = '';

  constructor(
    private addressService: AddressService,
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.addressService.addresses$.subscribe((list) => {
      this.addresses = list;
    });

    this.addressService.selectedAddress$.subscribe((sel) => {
      this.selectedAddress = sel || (this.addresses.length > 0 ? this.addresses[0] : null);
    });

    this.loadCheckoutItems();
    this.calculateTotals();
    this.generateNewCodCaptcha();
  }

  private loadCheckoutItems(): void {
    if (!this.isBrowser) {
      this.checkoutItems = [
        {
          _id: MOCK_PRODUCTS[0]._id,
          productName: MOCK_PRODUCTS[0].productName,
          brand: MOCK_PRODUCTS[0].brand,
          finalPrice: MOCK_PRODUCTS[0].basePrice - (MOCK_PRODUCTS[0].basePrice * MOCK_PRODUCTS[0].discount) / 100,
          basePrice: MOCK_PRODUCTS[0].basePrice,
          images: MOCK_PRODUCTS[0].images,
          quantity: 1
        }
      ];
      return;
    }

    // Check if buyNow exists
    const buyNowRaw = localStorage.getItem('buyNow');
    if (buyNowRaw) {
      try {
        const parsed = JSON.parse(buyNowRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.checkoutItems = parsed;
          return;
        }
      } catch {}
    }

    // Check cart items from localStorage
    const cartRaw = localStorage.getItem('cart');
    if (cartRaw) {
      try {
        const parsed = JSON.parse(cartRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.checkoutItems = parsed;
          return;
        }
      } catch {}
    }

    // Fallback seed
    this.checkoutItems = [
      {
        _id: MOCK_PRODUCTS[0]._id,
        productName: MOCK_PRODUCTS[0].productName,
        brand: MOCK_PRODUCTS[0].brand,
        finalPrice: MOCK_PRODUCTS[0].basePrice - (MOCK_PRODUCTS[0].basePrice * MOCK_PRODUCTS[0].discount) / 100,
        basePrice: MOCK_PRODUCTS[0].basePrice,
        images: MOCK_PRODUCTS[0].images,
        quantity: 1
      }
    ];
  }

  calculateTotals(): void {
    this.totalItems = this.checkoutItems.reduce((acc, it) => acc + (it.quantity || 1), 0);
    this.itemsTotal = this.checkoutItems.reduce(
      (acc, it) => acc + (it.finalPrice || it.basePrice || 0) * (it.quantity || 1),
      0
    );

    this.deliveryFee = this.selectedDeliverySpeed === 'same-day' ? 49 : 0;
    this.grandTotal = Math.max(
      0,
      this.itemsTotal + this.deliveryFee - this.cashbackDiscount - this.couponDiscount
    );
  }

  setDeliverySpeed(speed: string): void {
    this.selectedDeliverySpeed = speed;
    this.calculateTotals();
  }

  selectAddress(addr: UserAddress): void {
    this.selectedAddress = addr;
    this.addressService.selectAddress(addr);
  }

  saveQuickAddress(): void {
    if (!this.newAddressModel.fullName || !this.newAddressModel.phone || !this.newAddressModel.pincode) {
      alert('Please fill in required fields (Name, Phone, Pincode)');
      return;
    }
    const created = this.addressService.addAddress(this.newAddressModel);
    this.selectedAddress = created;
    this.isAddingNewAddress = false;
  }

  applyCoupon(): void {
    const code = this.enteredCoupon.trim().toUpperCase();
    if (code === 'SMART2026' || code === 'PLUS500') {
      this.couponDiscount = 500;
      this.couponApplied = true;
      this.couponMessage = 'Coupon SMART2026 applied! You saved an extra ₹500';
    } else if (code === 'FESTIVAL10') {
      this.couponDiscount = Math.floor(this.itemsTotal * 0.1);
      this.couponApplied = true;
      this.couponMessage = `Coupon FESTIVAL10 applied! You saved ₹${this.couponDiscount}`;
    } else {
      this.couponMessage = 'Invalid or expired coupon code';
      this.couponDiscount = 0;
      this.couponApplied = false;
    }
    this.calculateTotals();
  }

  removeCoupon(): void {
    this.couponDiscount = 0;
    this.couponApplied = false;
    this.couponMessage = '';
    this.calculateTotals();
  }

  generateNewCodCaptcha(): void {
    this.codCaptcha = String(Math.floor(1000 + Math.random() * 9000));
    this.enteredCodCaptcha = '';
    this.codError = '';
  }

  verifyUpi(): void {
    if (this.upiId.includes('@')) {
      this.isUpiVerified = true;
    } else {
      alert('Please enter a valid UPI ID (e.g. yourname@okhdfcbank)');
    }
  }

  placeOrder(): void {
    if (!this.selectedAddress) {
      alert('Please select or add a delivery address to proceed.');
      this.currentStep = 1;
      return;
    }

    if (this.selectedPaymentMethod === 'cod') {
      if (this.enteredCodCaptcha !== this.codCaptcha) {
        this.codError = 'Incorrect verification code. Please enter the numbers shown above.';
        return;
      }
    }

    // Start payment processing animation
    this.isProcessingPayment = true;
    this.processingMessage =
      this.selectedPaymentMethod === 'upi'
        ? 'Authorizing instant UPI mandate with your bank...'
        : this.selectedPaymentMethod === 'card'
        ? 'Contacting 3D-Secure payment gateway...'
        : this.selectedPaymentMethod === 'netbanking'
        ? 'Connecting to ' + this.selectedBank + ' secure portal...'
        : 'Confirming Cash on Delivery order...';

    setTimeout(() => {
      this.processingMessage = 'Generating official tax invoice & dispatching order to fulfillment hub...';
    }, 1200);

    setTimeout(() => {
      const orderItems = this.checkoutItems.map((it) => ({
        _id: it._id || it.id || 'prod-' + Math.random(),
        productName: it.productName || it.title || 'Product Item',
        brand: it.brand || 'SmartStore Brand',
        image: it.images?.[0] || 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
        quantity: it.quantity || 1,
        finalPrice: it.finalPrice || it.basePrice || 999,
        basePrice: it.basePrice || it.finalPrice || 999
      }));

      let paymentLabel = 'UPI (' + this.selectedUpiApp + ')';
      if (this.selectedPaymentMethod === 'card') paymentLabel = 'Credit/Debit Card (ending in 8912)';
      if (this.selectedPaymentMethod === 'netbanking') paymentLabel = 'Net Banking (' + this.selectedBank + ')';
      if (this.selectedPaymentMethod === 'cod') paymentLabel = 'Cash on Delivery (COD)';
      if (this.selectedPaymentMethod === 'emi') paymentLabel = 'SmartStore Pay Later (0% EMI)';

      const createdOrder = this.orderService.createOrder({
        items: orderItems,
        totalAmount: this.grandTotal,
        paymentMethod: paymentLabel,
        deliverySpeed:
          this.selectedDeliverySpeed === 'same-day'
            ? 'Same-Day Express'
            : this.selectedDeliverySpeed === 'express'
            ? 'SmartStore Plus 1-Day'
            : 'Standard Delivery',
        address: this.selectedAddress
      });

      // Clear Cart & buyNow
      if (this.isBrowser) {
        localStorage.removeItem('cart');
        localStorage.removeItem('buyNow');
        this.cartService.updateCart([]);
      }

      this.isProcessingPayment = false;
      this.router.navigate(['/orders/success']);
    }, 2400);
  }
}
