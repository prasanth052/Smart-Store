import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AddressRoutingModule } from './address-routing.module';
import { AddressComponent } from './address.component';
import { LocationModalComponent } from './location-modal/location-modal.component';

@NgModule({
  declarations: [
    AddressComponent,
    LocationModalComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    AddressRoutingModule
  ],
  exports: [
    AddressComponent,
    LocationModalComponent
  ]
})
export class AddressModule { }
