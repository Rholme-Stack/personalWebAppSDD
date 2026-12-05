import { PROFILE, SocialLink } from '../landing/profile';

/** Data of feature 008. See specs/008-panel-estadisticas/data-model.md. */

export type Network = SocialLink['network'];

/** The networks whose clicks are counted, in the same order as the links in About Me. */
export const NETWORKS: readonly Network[] = ['linkedin', 'github', 'instagram'];

/** How many clicks the dashboard lists (HU-6). */
export const LATEST_CLICKS = 50;

export interface Location {
  /** ISO 3166-1 two-letter code, or null when unknown. */
  readonly country: string | null;
  readonly city: string | null;
}

export interface LocationCount extends Location {
  readonly count: number;
}

export interface ClickRecord {
  readonly network: Network;
  readonly at: Date;
}

export interface DashboardData {
  readonly visits: {
    readonly today: number;
    readonly week: number;
    readonly month: number;
    readonly total: number;
  };
  readonly locations: readonly LocationCount[];
  readonly clickTotals: readonly { readonly network: Network; readonly count: number }[];
  readonly latestClicks: readonly ClickRecord[];
  /** Feature 009: null until tools/instagram updates the gallery for the first time. */
  readonly gallery: { readonly updatedAt: Date; readonly token: TokenState } | null;
}

/** Feature 009: Firestore instagram/status, written by tools/instagram (data-model.md). */
export interface GalleryStatus {
  readonly updatedAt: Date;
  readonly tokenExpiresAt: Date;
}

export type TokenState =
  { readonly kind: 'ok' | 'warning'; readonly days: number } | { readonly kind: 'expired' };

/** From this many days left, the dashboard warns that the token must be renewed (009, HU-7). */
export const TOKEN_WARNING_DAYS = 10;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days left, rounded down: 9 days and 20 hours are 9 days. */
export function tokenState(expiresAt: Date, now: Date): TokenState {
  const left = expiresAt.getTime() - now.getTime();
  if (left <= 0) {
    return { kind: 'expired' };
  }
  const days = Math.floor(left / DAY_MS);
  return { kind: days <= TOKEN_WARNING_DAYS ? 'warning' : 'ok', days };
}

/** "Caducado", "1 día" or "N días" (the dashboard is always in Spanish). */
export function tokenLabel(state: TokenState): string {
  if (state.kind === 'expired') {
    return 'Caducado';
  }
  return state.days === 1 ? '1 día' : `${state.days} días`;
}

/** "Today" starts at local midnight; the week and the month count back from now (HU-4). */
export function periodStarts(now: Date): { today: Date; week: Date; month: Date } {
  return {
    today: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    week: new Date(now.getTime() - 7 * DAY_MS),
    month: new Date(now.getTime() - 30 * DAY_MS),
  };
}

/** Id of the counter document of a location. Firestore ids cannot contain "/". */
export function locationId({ country, city }: Location): string {
  if (country === null) {
    return 'unknown';
  }
  return `${country}~${city === null ? '' : encodeURIComponent(city)}`;
}

/** Most visited first; ties in alphabetical order, so the table never reshuffles. */
export function sortLocations(locations: readonly LocationCount[]): LocationCount[] {
  return [...locations].sort(
    (a, b) => b.count - a.count || locationLabel(a).localeCompare(locationLabel(b), 'es'),
  );
}

function locationLabel(location: Location): string {
  return `${countryName(location.country)} ${location.city ?? ''}`;
}

const regionNames = new Intl.DisplayNames(['es'], { type: 'region' });

/** The dashboard is always in Spanish (HU-7). */
export function countryName(country: string | null): string {
  if (country === null) {
    return 'Desconocida';
  }
  return regionNames.of(country) ?? country;
}

const dateTimeFormat = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDateTime(date: Date): string {
  return dateTimeFormat.format(date);
}

export function networkLabel(network: Network): string {
  return PROFILE.socialLinks.find((link) => link.network === network)?.label ?? network;
}
