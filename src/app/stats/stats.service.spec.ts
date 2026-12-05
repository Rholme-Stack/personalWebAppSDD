import { TestBed } from '@angular/core/testing';
import { FakeFirebaseGateway, provideFakeBackends } from '../../testing/fake-backends';
import { StatsService } from './stats.service';
import { periodStarts } from './stats';

describe('StatsService', () => {
  let gateway: FakeFirebaseGateway;
  let stats: StatsService;
  const now = new Date(2026, 11, 2, 21, 30);

  beforeEach(() => {
    gateway = new FakeFirebaseGateway();
    TestBed.configureTestingModule({ providers: provideFakeBackends(gateway) });
    stats = TestBed.inject(StatsService);
  });

  it('should count the visits of today, the last 7 and 30 days and all time', async () => {
    const starts = periodStarts(now);
    const counts = new Map<number | null, number>([
      [starts.today.getTime(), 3],
      [starts.week.getTime(), 10],
      [starts.month.getTime(), 25],
      [null, 40],
    ]);
    vi.spyOn(gateway, 'countVisitsSince').mockImplementation(
      async (since) => counts.get(since ? since.getTime() : null) ?? -1,
    );

    const data = await stats.load(now);
    expect(data.visits).toEqual({ today: 3, week: 10, month: 25, total: 40 });
  });

  it('should list the locations from the most visited', async () => {
    vi.spyOn(gateway, 'readLocations').mockResolvedValue([
      { country: 'ES', city: 'Sevilla', count: 1 },
      { country: 'ES', city: 'Madrid', count: 4 },
    ]);
    const data = await stats.load(now);
    expect(data.locations.map((l) => l.city)).toEqual(['Madrid', 'Sevilla']);
  });

  it('should give the total of every network, even with no clicks', async () => {
    vi.spyOn(gateway, 'countClicks').mockImplementation(async (network) =>
      network === 'github' ? 7 : 0,
    );
    const data = await stats.load(now);
    expect(data.clickTotals).toEqual([
      { network: 'linkedin', count: 0 },
      { network: 'github', count: 7 },
      { network: 'instagram', count: 0 },
    ]);
  });

  // Feature 009, HU-7.
  it('should give the date of the last gallery update and the state of the token', async () => {
    const updatedAt = new Date(2026, 11, 1, 18, 0);
    const tokenExpiresAt = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
    vi.spyOn(gateway, 'readGalleryStatus').mockResolvedValue({ updatedAt, tokenExpiresAt });
    const data = await stats.load(now);
    expect(data.gallery).toEqual({ updatedAt, token: { kind: 'warning', days: 5 } });
  });

  it('should give no gallery state when it was never updated', async () => {
    const data = await stats.load(now);
    expect(data.gallery).toBeNull();
  });

  it('should ask for the latest 50 clicks', async () => {
    const latest = [{ network: 'linkedin' as const, at: new Date(2026, 11, 2, 20, 0) }];
    const read = vi.spyOn(gateway, 'readLatestClicks').mockResolvedValue(latest);
    const data = await stats.load(now);
    expect(read).toHaveBeenCalledWith(50);
    expect(data.latestClicks).toEqual(latest);
  });

  it('should fail when the data cannot be read', async () => {
    vi.spyOn(gateway, 'readLocations').mockRejectedValue(new Error('permission-denied'));
    await expect(stats.load(now)).rejects.toThrow('permission-denied');
  });
});
