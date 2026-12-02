import {
  NETWORKS,
  countryName,
  formatDateTime,
  locationId,
  networkLabel,
  periodStarts,
  sortLocations,
} from './stats';

describe('stats', () => {
  describe('periodStarts', () => {
    // Local time: "today" is the owner's day, wherever the browser is.
    const now = new Date(2026, 11, 2, 21, 30, 15);

    it('should start today at local midnight', () => {
      expect(periodStarts(now).today).toEqual(new Date(2026, 11, 2, 0, 0, 0, 0));
    });

    it('should start the week 7 days and the month 30 days before now', () => {
      const { week, month } = periodStarts(now);
      expect(now.getTime() - week.getTime()).toBe(7 * 24 * 60 * 60 * 1000);
      expect(now.getTime() - month.getTime()).toBe(30 * 24 * 60 * 60 * 1000);
    });
  });

  describe('locationId', () => {
    it('should name the unknown location "unknown"', () => {
      expect(locationId({ country: null, city: null })).toBe('unknown');
    });

    it('should join the country and the encoded city', () => {
      expect(locationId({ country: 'ES', city: 'Madrid' })).toBe('ES~Madrid');
      expect(locationId({ country: 'ES', city: 'Las Palmas' })).toBe('ES~Las%20Palmas');
    });

    it('should never contain a slash, which Firestore does not allow in ids', () => {
      expect(locationId({ country: 'US', city: 'A/B' })).not.toContain('/');
    });

    it('should keep a country without a city apart', () => {
      expect(locationId({ country: 'ES', city: null })).toBe('ES~');
    });
  });

  describe('sortLocations', () => {
    it('should put the most visited first and break ties by name', () => {
      const sorted = sortLocations([
        { country: 'ES', city: 'Sevilla', count: 2 },
        { country: null, city: null, count: 5 },
        { country: 'ES', city: 'Madrid', count: 9 },
        { country: 'ES', city: 'Bilbao', count: 2 },
      ]);
      expect(sorted.map((l) => l.city)).toEqual(['Madrid', null, 'Bilbao', 'Sevilla']);
    });

    it('should not change the list it receives', () => {
      const list = [
        { country: 'ES', city: 'B', count: 1 },
        { country: 'ES', city: 'A', count: 2 },
      ];
      sortLocations(list);
      expect(list[0].city).toBe('B');
    });
  });

  describe('countryName', () => {
    it('should name the country in Spanish', () => {
      expect(countryName('ES')).toBe('España');
      expect(countryName('US')).toBe('Estados Unidos');
    });

    it('should say "Desconocida" for an unknown location', () => {
      expect(countryName(null)).toBe('Desconocida');
    });
  });

  it('should write the date and time in Spanish', () => {
    expect(formatDateTime(new Date(2026, 11, 2, 9, 5))).toBe('2 dic 2026, 9:05');
  });

  it('should list the three networks and name them like the links', () => {
    expect(NETWORKS).toEqual(['linkedin', 'github', 'instagram']);
    expect(NETWORKS.map(networkLabel)).toEqual(['LinkedIn', 'GitHub', 'Instagram']);
  });
});
