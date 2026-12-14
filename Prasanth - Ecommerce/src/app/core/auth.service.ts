import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export type UserRole = 'admin' | 'customer';

export interface Session {
  username: string;
  role: UserRole;
}

const SESSION_KEY = 'smartstore_session';

/**
 * Tracks who is signed in, for the router guard to read.
 *
 * This is presentation only. The session lives in localStorage, where the
 * user can edit it, and the API accepts every request without credentials —
 * so this hides the admin screens, it does not protect the data behind them.
 * Anything that must actually be restricted needs authentication on the
 * server.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isBrowser: boolean;
  private sessionSubject = new BehaviorSubject<Session | null>(null);
  session$ = this.sessionSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.sessionSubject.next(this.readSession());
  }

  private readSession(): Session | null {
    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.username === 'string' &&
          (parsed.role === 'admin' || parsed.role === 'customer')) {
        return parsed as Session;
      }
    } catch (e) {
      console.warn('Ignoring unreadable session:', e);
    }
    return null;
  }

  startSession(username: string, role: UserRole): void {
    const session: Session = { username, role };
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

  isLoggedIn(): boolean {
    return this.session !== null;
  }

  isAdmin(): boolean {
    return this.session?.role === 'admin';
  }
}
