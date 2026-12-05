import { Injectable, inject } from '@angular/core';
import { FirebaseGateway } from '../firebase/firebase.gateway';
import {
  DashboardData,
  LATEST_CLICKS,
  NETWORKS,
  periodStarts,
  sortLocations,
  tokenState,
} from './stats';

/**
 * Reads what the dashboard shows. It asks Firestore for counts instead of reading every visit,
 * so a load costs about the same number of reads however many visits there are (Spark quota).
 */
@Injectable({ providedIn: 'root' })
export class StatsService {
  private readonly gateway = inject(FirebaseGateway);

  async load(now = new Date()): Promise<DashboardData> {
    const { today, week, month } = periodStarts(now);
    const [visits, locations, clicks, latestClicks, gallery] = await Promise.all([
      Promise.all([today, week, month, null].map((since) => this.gateway.countVisitsSince(since))),
      this.gateway.readLocations(),
      Promise.all(NETWORKS.map((network) => this.gateway.countClicks(network))),
      this.gateway.readLatestClicks(LATEST_CLICKS),
      this.gateway.readGalleryStatus(),
    ]);
    return {
      visits: { today: visits[0], week: visits[1], month: visits[2], total: visits[3] },
      locations: sortLocations(locations),
      clickTotals: NETWORKS.map((network, index) => ({ network, count: clicks[index] })),
      latestClicks,
      // The token state uses the same "now" as the periods, so the template only displays it.
      gallery: gallery && {
        updatedAt: gallery.updatedAt,
        token: tokenState(gallery.tokenExpiresAt, now),
      },
    };
  }
}
