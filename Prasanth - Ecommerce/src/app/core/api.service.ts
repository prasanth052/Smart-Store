import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { Observable, map, retry, timer } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.apiUrl;
  constructor(private http: HttpClient) { }

  getAllproducts(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/products`).pipe(
      map((res) => {
        // The API normally returns an array; when the database is down it
        // returns { message: '...' } — never let that reach the components.
        if (Array.isArray(res)) return res;
        if (Array.isArray(res?.products)) return res.products;
        throw new Error(res?.message || 'Unexpected response from the products API');
      }),
      // Render free tier cold-starts: retry twice before giving up.
      retry({ count: 2, delay: () => timer(1500) })
    );
  }
}
