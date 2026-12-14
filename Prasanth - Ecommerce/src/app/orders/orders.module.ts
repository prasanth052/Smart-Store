import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { OrdersRoutingModule } from './orders-routing.module';
import { OrdersComponent } from './orders.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { OrderSuccessComponent } from './order-success/order-success.component';
import { OrderHistoryComponent } from './order-history/order-history.component';

@NgModule({
  declarations: [
    OrdersComponent,
    CheckoutComponent,
    OrderSuccessComponent,
    OrderHistoryComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    OrdersRoutingModule
  ]
})
export class OrdersModule { }
