import { Injectable } from '@angular/core';
import type { ClickRecord, GalleryStatus, Location, LocationCount, Network } from '../stats/stats';

type Sdk = typeof import('./firebase-sdk');

/**
 * The way into Firebase for the rest of the app. It downloads the SDK the first time it is needed,
 * so Firebase stays out of the initial load (ADR 0005), and tests replace it with a fake.
 */
@Injectable({ providedIn: 'root' })
export class FirebaseGateway {
  private sdk?: Promise<Sdk>;

  watchUser(callback: (signedIn: boolean) => void): Promise<void> {
    return this.load().then((sdk) => sdk.watchUser(callback));
  }

  signIn(email: string, password: string): Promise<void> {
    return this.load().then((sdk) => sdk.signIn(email, password));
  }

  signOut(): Promise<void> {
    return this.load().then((sdk) => sdk.signOut());
  }

  writeVisit(location: Location): Promise<void> {
    return this.load().then((sdk) => sdk.writeVisit(location));
  }

  writeClick(network: Network): Promise<void> {
    return this.load().then((sdk) => sdk.writeClick(network));
  }

  countVisitsSince(since: Date | null): Promise<number> {
    return this.load().then((sdk) => sdk.countVisitsSince(since));
  }

  countClicks(network: Network): Promise<number> {
    return this.load().then((sdk) => sdk.countClicks(network));
  }

  readLocations(): Promise<LocationCount[]> {
    return this.load().then((sdk) => sdk.readLocations());
  }

  readLatestClicks(max: number): Promise<ClickRecord[]> {
    return this.load().then((sdk) => sdk.readLatestClicks(max));
  }

  readGalleryStatus(): Promise<GalleryStatus | null> {
    return this.load().then((sdk) => sdk.readGalleryStatus());
  }

  /** Downloads the SDK once. If the download fails (offline), the next call tries again. */
  private load(): Promise<Sdk> {
    this.sdk ??= import('./firebase-sdk').catch((error: unknown) => {
      this.sdk = undefined;
      throw error;
    });
    return this.sdk;
  }
}
