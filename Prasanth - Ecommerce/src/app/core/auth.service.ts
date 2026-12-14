import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export type UserRole = 'admin' | 'customer';

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Session {
  token: string;
  user: AuthUser;
}

/**
 * Exported so the HTTP interceptor can read the token without injecting this
 * service — injecting it would create a cycle, since this service depends on
 * HttpClient, which depends on the interceptor.
 */
export const SESSION_KEY = 'smartstore_session';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isBrowser: boolean;
  private sessionSubject = new BehaviorSubject<Session | null>(null);
  session$ = this.sessionSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.sessionSubject.next(this.readSession());
  }

  private readSession(): Session | null {
    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.token && parsed?.user?.role) return parsed as Session;
    } catch (e) {
      console.warn('Ignoring unreadable session:', e);
    }
    return null;
  }

  /** Verifies the credentials against the API; the role comes from the server. */
  login(email: string, password: string): Observable<Session> {
    return this.http
      .post<Session>(`${environment.apiUrl}/users/login`, { email, password })
      .pipe(tap((session) => this.store(session)));
  }

  register(name: string, email: string, password: string): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${environment.apiUrl}/users`, { name, email, password });
  }

  private store(session: Session): void {
    if (this.isBrowser) {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch (e) {
        console.error('Could not persist the session:', e);
      }
    }
    this.sessionSubject.next(session);
  }

  logout(): void {
    if (this.isBrowser) {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch (e) {
        console.error('Could not clear the session:', e);
      }
    }
    this.sessionSubject.next(null);
  }

  get session(): Session | null {
    return this.sessionSubject.value;
  }

  get token(): string | null {
    return this.session?.token ?? null;
  }

  isLoggedIn(): boolean {
    return this.session !== null;
  }

  /**
   * What the browser believes. The server re-checks the token's role on every
   * protected request, so editing this away only reveals screens, not data.
   */
  isAdmin(): boolean {
    return this.session?.user?.role === 'admin';
  }
}
