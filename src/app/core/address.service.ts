import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export interface UserAddress {
  id: string;
  fullName: string;
  phone: string;
  pincode: string;
  locality: string;
  address: string;
  city: string;
  state: string;
  landmark?: string;
  alternatePhone?: string;
  type: 'Home' | 'Work';
  isDefault: boolean;
}

const DEFAULT_ADDRESSES: UserAddress[] = [
  {
    id: 'addr-1',
    fullName: 'Prasanth Kuppusamy',
    phone: '9876543210',
    pincode: '600028',
    locality: 'Raja Annamalaipuram',
    address: 'Flat 4B, Emerald Heights, Greenways Road',
    city: 'Chennai',
    state: 'Tamil Nadu',
    landmark: 'Near MRTS Station',
    alternatePhone: '9123456780',
    type: 'Home',
    isDefault: true
  },
  {
    id: 'addr-2',
    fullName: 'Prasanth Kuppusamy',
    phone: '9876543210',
    pincode: '600001',
    locality: 'George Town',
    address: 'Floor 3, Tech Solutions Hub, Parrys Corner',
    city: 'Chennai',
    state: 'Tamil Nadu',
    landmark: 'Opposite High Court',
    alternatePhone: '',
    type: 'Work',
    isDefault: false
  }
];

@Injectable({
  providedIn: 'root'
})
export class AddressService {
  private isBrowser: boolean;
  private addressesSubject = new BehaviorSubject<UserAddress[]>([]);
  addresses$: Observable<UserAddress[]> = this.addressesSubject.asObservable();

  private selectedAddressSubject = new BehaviorSubject<UserAddress | null>(null);
  selectedAddress$: Observable<UserAddress | null> = this.selectedAddressSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.loadAddresses();
  }

  private loadAddresses(): void {
    if (!this.isBrowser) {
      this.addressesSubject.next(DEFAULT_ADDRESSES);
      this.selectedAddressSubject.next(DEFAULT_ADDRESSES[0]);
      return;
    }

    try {
      const raw = localStorage.getItem('userAddresses');
      if (raw) {
        const list: UserAddress[] = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0) {
          this.addressesSubject.next(list);
          const defaultAddr = list.find((a) => a.isDefault) || list[0];
          this.selectedAddressSubject.next(defaultAddr);
          return;
        }
      }
    } catch {}

    // Initial seed
    this.saveAddresses(DEFAULT_ADDRESSES);
    this.selectedAddressSubject.next(DEFAULT_ADDRESSES[0]);
  }

  private saveAddresses(list: UserAddress[]): void {
    this.addressesSubject.next(list);
    if (this.isBrowser) {
      localStorage.setItem('userAddresses', JSON.stringify(list));
    }
  }

  getAddresses(): UserAddress[] {
    return this.addressesSubject.value;
  }

  getSelectedAddress(): UserAddress | null {
    return this.selectedAddressSubject.value;
  }

  selectAddress(address: UserAddress): void {
    this.selectedAddressSubject.next(address);
    if (this.isBrowser) {
      localStorage.setItem('selectedAddressId', address.id);
      localStorage.setItem('userPincode', address.pincode);
      localStorage.setItem('userCity', address.city);
    }
  }

  addAddress(address: Omit<UserAddress, 'id'>): UserAddress {
    const list = [...this.addressesSubject.value];
    const newId = 'addr-' + Date.now();
    const newAddress: UserAddress = {
      ...address,
      id: newId
    };

    if (newAddress.isDefault || list.length === 0) {
      list.forEach((a) => (a.isDefault = false));
      newAddress.isDefault = true;
    }

    list.unshift(newAddress);
    this.saveAddresses(list);
    if (newAddress.isDefault) {
      this.selectAddress(newAddress);
    }
    return newAddress;
  }

  updateAddress(id: string, updated: Partial<UserAddress>): void {
    let list = [...this.addressesSubject.value];
    const idx = list.findIndex((a) => a.id === id);
    if (idx >= 0) {
      if (updated.isDefault) {
        list.forEach((a) => (a.isDefault = false));
      }
      list[idx] = { ...list[idx], ...updated };
      this.saveAddresses(list);
      if (this.selectedAddressSubject.value?.id === id) {
        this.selectedAddressSubject.next(list[idx]);
      }
    }
  }

  deleteAddress(id: string): void {
    let list = this.addressesSubject.value.filter((a) => a.id !== id);
    if (list.length > 0 && !list.some((a) => a.isDefault)) {
      list[0].isDefault = true;
    }
    this.saveAddresses(list);
    if (this.selectedAddressSubject.value?.id === id) {
      this.selectedAddressSubject.next(list[0] || null);
    }
  }

  setDefault(id: string): void {
    let list = [...this.addressesSubject.value];
    list.forEach((a) => (a.isDefault = a.id === id));
    this.saveAddresses(list);
    const def = list.find((a) => a.id === id);
    if (def) this.selectAddress(def);
  }

  // Auto city & state lookup by Indian Pincode
  lookupPincode(pin: string): { city: string; state: string } | null {
    if (!pin || pin.length < 2) return null;
    const prefix2 = pin.substring(0, 2);
    const prefix3 = pin.substring(0, 3);

    if (prefix2 === '60' || prefix2 === '61' || prefix2 === '62' || prefix2 === '63' || prefix2 === '64') {
      return { city: prefix3 === '600' ? 'Chennai' : 'Coimbatore', state: 'Tamil Nadu' };
    }
    if (prefix2 === '56' || prefix2 === '57' || prefix2 === '58' || prefix2 === '59') {
      return { city: 'Bengaluru', state: 'Karnataka' };
    }
    if (prefix2 === '40' || prefix2 === '41' || prefix2 === '42' || prefix2 === '43' || prefix2 === '44') {
      return { city: prefix3 === '400' ? 'Mumbai' : 'Pune', state: 'Maharashtra' };
    }
    if (prefix2 === '11') {
      return { city: 'New Delhi', state: 'Delhi' };
    }
    if (prefix2 === '50' || prefix2 === '51' || prefix2 === '52' || prefix2 === '53') {
      return { city: 'Hyderabad', state: 'Telangana' };
    }
    if (prefix2 === '70' || prefix2 === '71' || prefix2 === '72') {
      return { city: 'Kolkata', state: 'West Bengal' };
    }
    if (prefix2 === '38' || prefix2 === '39') {
      return { city: 'Ahmedabad', state: 'Gujarat' };
    }
    return null;
  }
}
