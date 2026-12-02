import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Only for the interface: without a session, the dashboard sends you to the login page (HU-3).
 * What really protects the data are the Firestore rules.
 */
export const ownerGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const signedIn = await inject(AuthService).isSignedIn();
  return signedIn || router.createUrlTree(['/login']);
};
