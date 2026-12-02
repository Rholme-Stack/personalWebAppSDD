import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FakeFirebaseGateway, provideFakeBackends } from '../../../testing/fake-backends';
import { LanguageService } from '../../i18n/language.service';
import { DashboardData } from '../stats';
import { StatsService } from '../stats.service';
import { Dashboard } from './dashboard';

const DATA: DashboardData = {
  visits: { today: 2, week: 9, month: 31, total: 120 },
  locations: [
    { country: 'ES', city: 'Madrid', count: 70 },
    { country: null, city: null, count: 30 },
    { country: 'US', city: null, count: 20 },
  ],
  clickTotals: [
    { network: 'linkedin', count: 5 },
    { network: 'github', count: 0 },
    { network: 'instagram', count: 3 },
  ],
  latestClicks: [
    { network: 'instagram', at: new Date(2026, 11, 2, 21, 5) },
    { network: 'linkedin', at: new Date(2026, 11, 1, 9, 30) },
  ],
};

const EMPTY: DashboardData = {
  visits: { today: 0, week: 0, month: 0, total: 0 },
  locations: [],
  clickTotals: [
    { network: 'linkedin', count: 0 },
    { network: 'github', count: 0 },
    { network: 'instagram', count: 0 },
  ],
  latestClicks: [],
};

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  let compiled: HTMLElement;
  let load: ReturnType<typeof vi.fn>;

  /** waitForData: false when the data never arrives, since whenStable() would wait for it. */
  async function render(setUp: () => void, { waitForData = true } = {}) {
    load = vi.fn();
    setUp();
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideFakeBackends(new FakeFirebaseGateway()),
        { provide: StatsService, useValue: { load } },
      ],
    }).compileComponents();
    // The rest of the site is in English: the dashboard must stay in Spanish anyway (HU-7).
    TestBed.inject(LanguageService).setLang('en');
    fixture = TestBed.createComponent(Dashboard);
    compiled = fixture.nativeElement as HTMLElement;
    if (waitForData) {
      await settle();
    } else {
      fixture.detectChanges();
    }
  }

  async function settle() {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  function text(selector: string) {
    return compiled.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  }

  function rows(tableLabel: string) {
    const table = compiled.querySelector(`table[aria-labelledby="${tableLabel}"]`);
    return Array.from(table?.querySelectorAll('tbody tr') ?? []).map((row) =>
      Array.from(row.querySelectorAll('td')).map((cell) => cell.textContent?.trim()),
    );
  }

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should be in Spanish, with the header', async () => {
    await render(() => load.mockResolvedValue(EMPTY));
    expect(text('h1')).toBe('Dashboard');
    expect(compiled.querySelector('main')?.getAttribute('lang')).toBe('es');
    expect(compiled.querySelector('app-site-header')).not.toBeNull();
  });

  it('should say that it is loading', async () => {
    await render(() => load.mockReturnValue(new Promise(() => {})), { waitForData: false });
    expect(text('[role="status"]')).toBe('Cargando datos…');
    expect(compiled.querySelector('table')).toBeNull();
  });

  it('should explain a failure and load again with "Reintentar"', async () => {
    await render(() => load.mockRejectedValueOnce(new Error('permission-denied')));
    expect(text('[role="alert"] p')).toBe('No se pudieron cargar los datos.');

    load.mockResolvedValue(DATA);
    compiled.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await settle();
    expect(load).toHaveBeenCalledTimes(2);
    expect(compiled.querySelector('[role="alert"]')).toBeNull();
    expect(text('.visits')).toContain('120');
  });

  it('should show the visits of today, 7 days, 30 days and all time', async () => {
    await render(() => load.mockResolvedValue(DATA));
    const tiles = Array.from(compiled.querySelectorAll('.visits dl > div')).map((tile) => [
      tile.querySelector('dt')?.textContent?.trim(),
      tile.querySelector('dd')?.textContent?.trim(),
    ]);
    expect(tiles).toEqual([
      ['Hoy', '2'],
      ['Últimos 7 días', '9'],
      ['Últimos 30 días', '31'],
      ['Desde siempre', '120'],
    ]);
  });

  it('should list the locations in Spanish, as they come', async () => {
    await render(() => load.mockResolvedValue(DATA));
    expect(rows('locations-title')).toEqual([
      ['España', 'Madrid', '70'],
      ['Desconocida', '—', '30'],
      ['Estados Unidos', '—', '20'],
    ]);
  });

  it('should give the clicks of every network, with 0 too', async () => {
    await render(() => load.mockResolvedValue(DATA));
    expect(rows('clicks-title')).toEqual([
      ['LinkedIn', '5'],
      ['GitHub', '0'],
      ['Instagram', '3'],
    ]);
  });

  it('should list the latest clicks with their date', async () => {
    await render(() => load.mockResolvedValue(DATA));
    expect(rows('latest-title')).toEqual([
      ['Instagram', '2 dic 2026, 21:05'],
      ['LinkedIn', '1 dic 2026, 9:30'],
    ]);
  });

  it('should show zeros and say there is no data yet', async () => {
    await render(() => load.mockResolvedValue(EMPTY));
    const values = Array.from(compiled.querySelectorAll('.visits dd')).map((dd) =>
      dd.textContent?.trim(),
    );
    expect(values).toEqual(['0', '0', '0', '0']);
    expect(rows('clicks-title').map((row) => row[1])).toEqual(['0', '0', '0']);
    expect(compiled.querySelectorAll('.empty').length).toBe(3);
    expect(text('.visits .empty')).toBe('Aún no hay datos.');
    expect(compiled.querySelector('table[aria-labelledby="locations-title"]')).toBeNull();
    expect(compiled.querySelector('table[aria-labelledby="latest-title"]')).toBeNull();
  });

  it('should let the tables scroll with the keyboard, each one named after its title', async () => {
    await render(() => load.mockResolvedValue(DATA));
    const regions = Array.from(compiled.querySelectorAll<HTMLElement>('.table-scroll'));
    expect(regions.length).toBe(3);
    for (const region of regions) {
      const table = region.querySelector('table')!;
      expect(region.getAttribute('role')).toBe('region');
      expect(region.tabIndex).toBe(0);
      expect(region.getAttribute('aria-labelledby')).toBe(table.getAttribute('aria-labelledby'));
      expect(compiled.querySelector(`#${table.getAttribute('aria-labelledby')}`)).not.toBeNull();
      expect(table.querySelectorAll('th[scope="col"]').length).toBeGreaterThan(0);
    }
  });
});
