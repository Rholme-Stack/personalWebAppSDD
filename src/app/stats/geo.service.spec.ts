import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { GEO_URL, GeoService } from './geo.service';

describe('GeoService', () => {
  let service: GeoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(GeoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  async function locateWith(body: string | object) {
    const location = service.locate();
    http.expectOne(GEO_URL).flush(body);
    return location;
  }

  it('should ask GeoJS and keep only the country code and the city', async () => {
    const location = await locateWith({
      ip: '203.0.113.7',
      country: 'Spain',
      country_code: 'ES',
      city: 'Madrid',
      latitude: '40.4',
    });
    expect(location).toEqual({ country: 'ES', city: 'Madrid' });
  });

  it('should trim the city', async () => {
    expect(await locateWith({ country_code: 'ES', city: '  Madrid ' })).toEqual({
      country: 'ES',
      city: 'Madrid',
    });
  });

  it('should keep the country when the city is missing, empty or too long', async () => {
    for (const city of [undefined, '', '   ', 'x'.repeat(101), 42]) {
      expect(await locateWith({ country_code: 'ES', city })).toEqual({ country: 'ES', city: null });
    }
  });

  it('should give an unknown location when the country code is not valid', async () => {
    for (const country_code of [undefined, '', 'es', 'ESP', 'E1', null]) {
      expect(await locateWith({ country_code, city: 'Madrid' })).toEqual({
        country: null,
        city: null,
      });
    }
  });

  it('should give an unknown location when the answer is not an object', async () => {
    expect(await locateWith('nope')).toEqual({ country: null, city: null });
  });

  it('should give an unknown location when the request fails', async () => {
    const location = service.locate();
    http.expectOne(GEO_URL).error(new ProgressEvent('error'));
    expect(await location).toEqual({ country: null, city: null });
  });

  it('should give an unknown location after 3 seconds without an answer', async () => {
    vi.useFakeTimers();
    const location = service.locate();
    const request = http.expectOne(GEO_URL);
    vi.advanceTimersByTime(3000);
    expect(await location).toEqual({ country: null, city: null });
    expect(request.cancelled).toBe(true);
  });
});
