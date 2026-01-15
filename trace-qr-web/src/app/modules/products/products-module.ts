import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms'; // Bổ sung FormsModule nếu cần dùng ngModel
import { RouterModule } from '@angular/router';

import { ProductsRoutingModule } from './products-routing-module';
import { ProductListComponent } from './pages/product-list/product-list.component';
import { ProductCreateEditComponent } from './pages/product-create-edit/product-create-edit.component';

@NgModule({
  declarations: [
   
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,          
    ProductsRoutingModule,
    
  
    ProductListComponent,
    ProductCreateEditComponent
  ],
  providers: [
  ]
})
export class ProductsModule {}