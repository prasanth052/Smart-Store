import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AddressService, UserAddress } from '../core/address.service';

@Component({
  selector: 'app-address',
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.scss'],
})
export class AddressComponent implements OnInit {
  addresses: UserAddress[] = [];
  selectedAddressId: string = '';

  isAddingAddress: boolean = false;
  editingAddressId: string | null = null;

  // Form Model
  formModel: {
    fullName: string;
    phone: string;
    pincode: string;
    locality: string;
    address: string;
    city: string;
    state: string;
    landmark: string;
    alternatePhone: string;
    type: 'Home' | 'Work';
    isDefault: boolean;
  } = this.getEmptyForm();

  formError: string = '';
  formSuccess: string = '';

  indianStates: string[] = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Delhi',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal'
  ];

  constructor(
    private addressService: AddressService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.addressService.addresses$.subscribe((list) => {
      this.addresses = list;
    });

    this.addressService.selectedAddress$.subscribe((sel) => {
      if (sel) this.selectedAddressId = sel.id;
    });
  }

  getEmptyForm() {
    return {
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
  }

  startAdd(): void {
    this.editingAddressId = null;
    this.formModel = this.getEmptyForm();
    this.formError = '';
    this.formSuccess = '';
    this.isAddingAddress = true;
  }

  cancelForm(): void {
    this.isAddingAddress = false;
    this.editingAddressId = null;
    this.formError = '';
  }

  startEdit(addr: UserAddress): void {
    this.editingAddressId = addr.id;
    this.formModel = {
      fullName: addr.fullName,
      phone: addr.phone,
      pincode: addr.pincode,
      locality: addr.locality,
      address: addr.address,
      city: addr.city,
      state: addr.state,
      landmark: addr.landmark || '',
      alternatePhone: addr.alternatePhone || '',
      type: addr.type,
      isDefault: addr.isDefault
    };
    this.formError = '';
    this.formSuccess = '';
    this.isAddingAddress = true;
  }

  onPincodeChange(): void {
    if (this.formModel.pincode && this.formModel.pincode.length >= 3) {
      const lookup = this.addressService.lookupPincode(this.formModel.pincode);
      if (lookup) {
        this.formModel.city = lookup.city;
        this.formModel.state = lookup.state;
      }
    }
  }

  saveAddress(): void {
    this.formError = '';
    if (!this.formModel.fullName.trim()) {
      this.formError = 'Please enter your full name';
      return;
    }
    if (!/^[6-9]\d{9}$/.test(this.formModel.phone.trim())) {
      this.formError = 'Please enter a valid 10-digit Indian mobile number';
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(this.formModel.pincode.trim())) {
      this.formError = 'Please enter a valid 6-digit PIN code';
      return;
    }
    if (!this.formModel.locality.trim()) {
      this.formError = 'Please enter locality or street';
      return;
    }
    if (!this.formModel.address.trim()) {
      this.formError = 'Please enter flat / house no / building';
      return;
    }
    if (!this.formModel.city.trim() || !this.formModel.state.trim()) {
      this.formError = 'Please specify city and state';
      return;
    }

    if (this.editingAddressId) {
      this.addressService.updateAddress(this.editingAddressId, this.formModel);
      this.formSuccess = 'Address updated successfully!';
    } else {
      this.addressService.addAddress(this.formModel);
      this.formSuccess = 'Address added successfully!';
    }

    setTimeout(() => {
      this.isAddingAddress = false;
      this.editingAddressId = null;
      this.formSuccess = '';
    }, 800);
  }

  deleteAddress(id: string, e: Event): void {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this address?')) {
      this.addressService.deleteAddress(id);
    }
  }

  selectAddress(addr: UserAddress): void {
    this.addressService.selectAddress(addr);
  }

  setDefault(addr: UserAddress, e: Event): void {
    e.stopPropagation();
    this.addressService.setDefault(addr.id);
  }

  deliverHere(addr: UserAddress): void {
    this.addressService.selectAddress(addr);
    this.router.navigate(['/orders/checkout']);
  }
}
