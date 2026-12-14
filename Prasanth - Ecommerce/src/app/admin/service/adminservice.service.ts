import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminserviceService {

  constructor(private http: HttpClient) { }

  updateProduct(updateData: any) {
    return this.http.post<any>(`${environment.apiUrl}/products/updateproduct`, updateData);
  }

  addProduct(productData: any) {
    // Products are created on POST /products. There has never been an
    // /addproduct route, so the previous path 404'd on every attempt.
    return this.http.post<any>(`${environment.apiUrl}/products`, productData);
  }

  deleteProduct(id: string) {
    return this.http.delete<any>(`${environment.apiUrl}/products/${id}`);
  }
}
