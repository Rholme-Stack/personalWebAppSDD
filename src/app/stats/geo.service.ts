import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { Location } from './stats';

/** Free, no key, HTTPS and CORS (ADR 0006). It sees the visitor's IP; we never store it. */
export const GEO_URL = 'https://get.geojs.io/v1/ip/geo.json';

const TIMEOUT_MS = 3000;
const MAX_CITY_LENGTH = 100;

export const UNKNOWN_LOCATION: Location = { country: null, city: null };

@Injectable({ providedIn: 'root' })
export class GeoService {
  private readonly http = inject(HttpClient);

  /** Never fails: anything unexpected gives an unknown location (HU-1). */
  async locate(): Promise<Location> {
    try {
      const answer = await firstValueFrom(
        this.http.get<unknown>(GEO_URL).pipe(timeout(TIMEOUT_MS)),
      );
      return parseLocation(answer);
    } catch {
      return UNKNOWN_LOCATION;
    }
  }
}

/** Keeps only a valid country code and city: everything else in the answer is thrown away. */
function parseLocation(answer: unknown): Location {
  if (typeof answer !== 'object' || answer === null) {
    return UNKNOWN_LOCATION;
  }
  const fields = answer as Record<string, unknown>;
  const country = fields['country_code'];
  if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country)) {
    return UNKNOWN_LOCATION;
  }
  const city = typeof fields['city'] === 'string' ? fields['city'].trim() : '';
  const validCity = city.length >= 1 && city.length <= MAX_CITY_LENGTH;
  return { country, city: validCity ? city : null };
}
