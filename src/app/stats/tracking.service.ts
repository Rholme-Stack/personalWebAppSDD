import { Injectable, inject, isDevMode } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { FirebaseGateway } from '../firebase/firebase.gateway';
import { GeoService } from './geo.service';
import { Network } from './stats';

/** Set once the visit of this tab is saved; the browser clears it when the tab closes (HU-1). */
const VISIT_KEY = 'visit-recorded';

/**
 * Records visits and clicks anonymously. Neither method ever throws or makes the visitor wait:
 * if something fails, the record is lost and the page works the same (HU-1, HU-2).
 */
@Injectable({ providedIn: 'root' })
export class TrackingService {
  private readonly auth = inject(AuthService);
  private readonly geo = inject(GeoService);
  private readonly gateway = inject(FirebaseGateway);

  async recordVisit(): Promise<void> {
    try {
      if (isVisitRecorded() || (await this.auth.isSignedIn())) {
        return;
      }
      await this.gateway.writeVisit(await this.geo.locate());
      markVisitRecorded();
    } catch (error) {
      warn('The visit was not recorded', error);
    }
  }

  async recordClick(network: Network): Promise<void> {
    try {
      if (await this.auth.isSignedIn()) {
        return;
      }
      await this.gateway.writeClick(network);
    } catch (error) {
      warn('The click was not recorded', error);
    }
  }
}

function isVisitRecorded(): boolean {
  try {
    return sessionStorage.getItem(VISIT_KEY) !== null;
  } catch {
    return false;
  }
}

function markVisitRecorded(): void {
  try {
    sessionStorage.setItem(VISIT_KEY, '1');
  } catch {
    // Storage blocked: the visit may be counted again after a reload.
  }
}

/** Visitors never see it; while developing, it explains why nothing reaches Firestore. */
function warn(message: string, error: unknown): void {
  if (isDevMode()) {
    console.warn(message, error);
  }
}
