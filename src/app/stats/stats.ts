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
}

const DAY_MS = 24 * 60 * 60 * 1000;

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
