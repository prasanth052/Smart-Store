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
    return this.http.post<any>(`${environment.apiUrl}/products/addproduct`, productData);
  }
}
