import { TestBed } from '@angular/core/testing';
import { FakeFirebaseGateway, provideFakeBackends } from '../../testing/fake-backends';
import { GeoService } from './geo.service';
import { TrackingService } from './tracking.service';

describe('TrackingService', () => {
  let gateway: FakeFirebaseGateway;
  let tracking: TrackingService;

  function create(signedIn = false) {
    gateway = new FakeFirebaseGateway();
    gateway.signedIn = signedIn;
    TestBed.configureTestingModule({ providers: provideFakeBackends(gateway) });
    vi.spyOn(TestBed.inject(GeoService), 'locate').mockResolvedValue({
      country: 'ES',
      city: 'Madrid',
    });
    tracking = TestBed.inject(TrackingService);
  }

  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  describe('visits', () => {
    it('should record the visit with its location and remember it for the session', async () => {
      create();
      await tracking.recordVisit();
      expect(gateway.visits).toEqual([{ country: 'ES', city: 'Madrid' }]);
      expect(sessionStorage.getItem('visit-recorded')).toBe('1');
    });

    it('should count a visit only once per browser session', async () => {
      create();
      await tracking.recordVisit();
      await tracking.recordVisit();
      expect(gateway.visits.length).toBe(1);
    });

    it('should not count a visit already counted in this tab before a reload', async () => {
      sessionStorage.setItem('visit-recorded', '1');
      create();
      await tracking.recordVisit();
      expect(gateway.visits).toEqual([]);
    });

    it('should not count the owner', async () => {
      create(true);
      const locate = TestBed.inject(GeoService).locate;
      await tracking.recordVisit();
      expect(gateway.visits).toEqual([]);
      expect(locate).not.toHaveBeenCalled();
    });

    it('should record the visit even when the location is unknown', async () => {
      create();
      vi.mocked(TestBed.inject(GeoService).locate).mockResolvedValue({ country: null, city: null });
      await tracking.recordVisit();
      expect(gateway.visits).toEqual([{ country: null, city: null }]);
    });

    it('should not throw or remember the visit when it cannot be saved, so it is tried again', async () => {
      create();
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      vi.spyOn(gateway, 'writeVisit').mockRejectedValueOnce(new Error('permission-denied'));
      await expect(tracking.recordVisit()).resolves.toBeUndefined();
      expect(sessionStorage.getItem('visit-recorded')).toBeNull();

      await tracking.recordVisit();
      expect(gateway.visits.length).toBe(1);
    });

    it('should still work when the browser blocks session storage', async () => {
      create();
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('blocked');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('blocked');
      });
      await expect(tracking.recordVisit()).resolves.toBeUndefined();
      expect(gateway.visits.length).toBe(1);
    });
  });

  describe('clicks', () => {
    it('should record the network of the link', async () => {
      create();
      await tracking.recordClick('github');
      expect(gateway.clicks).toEqual(['github']);
    });

    it('should not count the owner', async () => {
      create(true);
      await tracking.recordClick('linkedin');
      expect(gateway.clicks).toEqual([]);
    });

    it('should not throw when the click cannot be saved', async () => {
      create();
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      vi.spyOn(gateway, 'writeClick').mockRejectedValue(new Error('offline'));
      await expect(tracking.recordClick('instagram')).resolves.toBeUndefined();
    });
  });
});
