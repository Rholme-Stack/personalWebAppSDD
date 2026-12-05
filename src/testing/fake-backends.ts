import { Provider } from '@angular/core';
import { FirebaseGateway } from '../app/firebase/firebase.gateway';
import { GeoService, UNKNOWN_LOCATION } from '../app/stats/geo.service';
import { ClickRecord, GalleryStatus, Location, LocationCount, Network } from '../app/stats/stats';

type PublicApi<T> = { [K in keyof T]: T[K] };

/**
 * In-memory stand-in for Firebase in tests: nothing leaves the test.
 * Each method can still be replaced with vi.spyOn(fake, '...') to make it fail or wait.
 */
export class FakeFirebaseGateway implements PublicApi<FirebaseGateway> {
  /** Whether Firebase finds a session when the app starts. */
  signedIn = false;
  readonly visits: Location[] = [];
  readonly clicks: Network[] = [];
  private listener?: (signedIn: boolean) => void;

  async watchUser(callback: (signedIn: boolean) => void): Promise<void> {
    this.listener = callback;
    callback(this.signedIn);
  }

  /** Simulates Firebase telling the app that the session started or ended. */
  emit(signedIn: boolean): void {
    this.signedIn = signedIn;
    this.listener?.(signedIn);
  }

  async signIn(_email: string, _password: string): Promise<void> {}

  async signOut(): Promise<void> {}

  async writeVisit(location: Location): Promise<void> {
    this.visits.push(location);
  }

  async writeClick(network: Network): Promise<void> {
    this.clicks.push(network);
  }

  async countVisitsSince(_since: Date | null): Promise<number> {
    return 0;
  }

  async countClicks(_network: Network): Promise<number> {
    return 0;
  }

  async readLocations(): Promise<LocationCount[]> {
    return [];
  }

  async readLatestClicks(_max: number): Promise<ClickRecord[]> {
    return [];
  }

  /** The gallery was never updated (feature 009). */
  async readGalleryStatus(): Promise<GalleryStatus | null> {
    return null;
  }
}

/** Replaces everything that leaves the browser: Firebase and the geolocation service. */
export function provideFakeBackends(gateway = new FakeFirebaseGateway()): Provider[] {
  return [
    { provide: FirebaseGateway, useValue: gateway },
    { provide: GeoService, useValue: { locate: async () => UNKNOWN_LOCATION } },
  ];
}
