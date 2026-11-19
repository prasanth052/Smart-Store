import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CartmoduleRoutingModule } from './cartmodule-routing.module';
import { CartmoduleComponent } from './cartmodule.component';
import { CartComponent } from './cart/cart.component';
import { CartSummaryComponent } from './cart-summary/cart-summary.component';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule } from '@angular/material/snack-bar';

@NgModule({
  declarations: [
    CartmoduleComponent,
    CartComponent,
    CartSummaryComponent
  ],
  imports: [
    CommonModule,MatIconModule,MatSnackBarModule,
    CartmoduleRoutingModule
  ]
})
export class CartmoduleModule { }
