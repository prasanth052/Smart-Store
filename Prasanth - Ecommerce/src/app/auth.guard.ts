import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree
} from '@angular/router';
import { AuthService } from './core/auth.service';

/**
 * Keeps signed-out visitors off guarded routes, and non-admins off routes
 * whose data says `userRole: 'admin'`.
 *
 * Note this only hides screens: the API has no authentication, so the records
 * these screens edit remain reachable by anyone who calls it directly.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    if (!this.auth.isLoggedIn()) {
      // Remember where they were headed so login can send them back.
      return this.router.createUrlTree(['/auth'], {
        queryParams: { returnUrl: state.url }
      });
    }

    const requiredRole = route.data?.['userRole'];
    if (requiredRole === 'admin' && !this.auth.isAdmin()) {
      return this.router.createUrlTree(['/products']);
    }

    return true;
  }
}
