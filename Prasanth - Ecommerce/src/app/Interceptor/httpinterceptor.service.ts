import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent
} from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, finalize } from 'rxjs';
import { NgxSpinnerService } from 'ngx-spinner';
import { environment } from '../../environments/environment';
import { SESSION_KEY } from '../core/auth.service';

@Injectable({
  providedIn: 'root'
})
export class HttpinterceptorService implements HttpInterceptor {
  private activeRequests = 0;
  private isBrowser: boolean;

  constructor(
    private spinner: NgxSpinnerService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  /**
   * Read straight from storage rather than injecting AuthService: that
   * service depends on HttpClient, which depends on this interceptor.
   */
  private token(): string | null {
    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw)?.token ?? null : null;
    } catch {
      return null;
    }
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Only our own API gets the token; sending it to third parties would
    // hand them a valid credential.
    const token = req.url.startsWith(environment.apiUrl) ? this.token() : null;
    const authorised = token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

    if (this.activeRequests === 0) {
      this.spinner.show();
    }
    this.activeRequests++;

    return next.handle(authorised).pipe(
      finalize(() => {
        this.activeRequests--;
        if (this.activeRequests === 0) {
          this.spinner.hide();
        }
      })
    );
  }
}
