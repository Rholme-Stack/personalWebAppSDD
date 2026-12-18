import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  fakeReducedMotion,
  fakeStripLayout,
  installDialogPolyfill,
} from '../../../testing/browser-fakes';
import { LanguageService } from '../../i18n/language.service';
import { Lang } from '../../i18n/translations';
import { GalleryPost } from '../gallery';
import { GalleryService } from '../gallery.service';
import { PhotoStrip } from './photo-strip';

const LONG = 'Ruta larga por la montaña. '.repeat(8);
const POSTS: GalleryPost[] = [
  {
    id: '1',
    image: 'instagram/1.jpg',
    caption: 'Atardecer 🌅\n#viajes',
    alt: 'Playa al atardecer',
  },
  { id: '2', image: 'instagram/2.png', caption: LONG, alt: null },
  { id: '3', image: 'instagram/3.webp', caption: '', alt: null },
];

describe('PhotoStrip', () => {
  let fixture: ComponentFixture<PhotoStrip>;
  let compiled: HTMLElement;

  async function render({
    posts = POSTS,
    lang = 'es' as Lang,
    reducedMotion = false,
    wide = false,
  }: { posts?: GalleryPost[]; lang?: Lang; reducedMotion?: boolean; wide?: boolean } = {}) {
    const motion = fakeReducedMotion(reducedMotion);
    // "wide": the posts are much wider than the strip, so it can loop (copies before and after).
    fakeStripLayout(wide ? { trackWidth: 3000, viewportWidth: 300 } : {});
    TestBed.configureTestingModule({
      imports: [PhotoStrip],
      providers: [{ provide: GalleryService, useValue: { load: async () => posts } }],
    });
    TestBed.inject(LanguageService).setLang(lang);
    fixture = TestBed.createComponent(PhotoStrip);
    compiled = fixture.nativeElement as HTMLElement;
    await settle();
    return motion;
  }

  async function settle() {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  /** The copy of the posts that assistive technology reads. */
  function mainTrack() {
    return compiled.querySelector<HTMLElement>('.track:not([aria-hidden])')!;
  }

  function cards() {
    return Array.from(mainTrack().querySelectorAll<HTMLElement>('.card'));
  }

  function button(text: string) {
    return Array.from(compiled.querySelectorAll<HTMLButtonElement>('button')).find(
      (candidate) => candidate.textContent?.trim() === text,
    );
  }

  beforeAll(() => installDialogPolyfill());

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('should say "Próximamente" when there are no posts', async () => {
    await render({ posts: [] });
    expect(compiled.querySelector('.coming-soon')?.textContent?.trim()).toBe('Próximamente');
    expect(compiled.querySelector('.viewport')).toBeNull();
  });

  it('should show one card per post, in order, with its photo and its caption', async () => {
    await render();
    expect(cards().length).toBe(3);
    const images = cards().map((card) => card.querySelector('img')!);
    expect(images.map((image) => image.getAttribute('src'))).toEqual([
      'instagram/1.jpg',
      'instagram/2.png',
      'instagram/3.webp',
    ]);
    expect(images.every((image) => image.getAttribute('loading') === 'lazy')).toBe(true);
    // Line breaks, emojis and hashtags are kept as plain text.
    expect(cards()[0].querySelector('.caption')?.textContent).toBe('Atardecer 🌅\n#viajes');
    expect(cards()[0].querySelector('.caption a')).toBeNull();
  });

  it('should not show an empty caption', async () => {
    await render();
    expect(cards()[2].querySelector('.caption')).toBeNull();
  });

  it('should announce each post as "Publicación N de N"', async () => {
    await render();
    expect(
      cards().map((card) => card.querySelector('.visually-hidden')?.textContent?.trim()),
    ).toEqual(['Publicación 1 de 3', 'Publicación 2 de 3', 'Publicación 3 de 3']);
  });

  it('should describe each photo with its Instagram description, or the default one', async () => {
    await render();
    const photos = cards().map((card) => card.querySelector<HTMLButtonElement>('button.photo')!);
    expect(photos.map((photo) => photo.getAttribute('aria-label'))).toEqual([
      'Ampliar foto: Playa al atardecer',
      'Ampliar foto: Foto de Rodrigo en Instagram',
      'Ampliar foto: Foto de Rodrigo en Instagram',
    ]);
    expect(photos[0].querySelector('img')?.getAttribute('alt')).toBe('Playa al atardecer');
    expect(photos[1].querySelector('img')?.getAttribute('alt')).toBe(
      'Foto de Rodrigo en Instagram',
    );
  });

  it('should offer "Ver más" only for captions longer than three lines', async () => {
    await render();
    expect(cards()[0].querySelector('.more')).toBeNull();
    const more = cards()[1].querySelector<HTMLButtonElement>('.more')!;
    expect(more.textContent?.trim()).toBe('Ver más');
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(more.getAttribute('aria-controls')).toBe(cards()[1].querySelector('.caption')!.id);
  });

  it('should expand and collapse a caption with "Ver más" / "Ver menos"', async () => {
    await render();
    cards()[1].querySelector<HTMLButtonElement>('.more')!.click();
    await settle();
    const more = cards()[1].querySelector<HTMLButtonElement>('.more')!;
    expect(more.textContent?.trim()).toBe('Ver menos');
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(cards()[1].querySelector('.caption')?.classList).toContain('expanded');

    more.click();
    await settle();
    expect(cards()[1].querySelector('.more')?.textContent?.trim()).toBe('Ver más');
    expect(cards()[1].querySelector('.caption')?.classList).not.toContain('expanded');
  });

  it('should be a named region that the keyboard can reach and scroll', async () => {
    await render();
    const viewport = compiled.querySelector<HTMLElement>('.viewport')!;
    expect(viewport.getAttribute('role')).toBe('region');
    expect(viewport.getAttribute('aria-label')).toBe('Fotos de Instagram');
    expect(viewport.tabIndex).toBe(0);
  });

  it('should have arrows to go to the previous and next photo', async () => {
    await render();
    expect(compiled.querySelector('button.arrow.previous')?.getAttribute('aria-label')).toBe(
      'Foto anterior',
    );
    expect(compiled.querySelector('button.arrow.next')?.getAttribute('aria-label')).toBe(
      'Foto siguiente',
    );
  });

  it.each<[Lang, string, string]>([
    ['en', 'Pause', 'Resume'],
    ['es', 'Pausar', 'Reanudar'],
    ['pt-BR', 'Pausar', 'Retomar'],
  ])(
    'should have no pause button, in %s either (feature 011, HU-4)',
    async (lang, pause, resume) => {
      await render({ lang, wide: true });
      expect(compiled.querySelectorAll('.track').length).toBe(3);
      expect(button(pause)).toBeUndefined();
      expect(button(resume)).toBeUndefined();
      expect(compiled.querySelector('.controls, .pause')).toBeNull();
      // Only the arrows, the photos and "Ver más" are buttons.
      const names = Array.from(compiled.querySelectorAll('button')).map(
        (candidate) => candidate.getAttribute('aria-label') ?? candidate.textContent?.trim(),
      );
      expect(names.join(' ').toLowerCase()).not.toMatch(/paus|pause|reanud|resume|retomar/);
    },
  );

  it('should repeat the posts before and after for the loop, hidden from screen readers', async () => {
    await render({ wide: true });
    const tracks = Array.from(compiled.querySelectorAll('.track'));
    expect(tracks.length).toBe(3);
    const copies = tracks.filter((track) => track.getAttribute('aria-hidden') === 'true');
    expect(copies.length).toBe(2);
    expect(copies.every((copy) => copy.hasAttribute('inert'))).toBe(true);
    // Read once: only the main copy has the "Publicación N de N" texts in the accessibility tree.
    expect(cards().length).toBe(3);
  });

  it('should not loop or move when the posts fit in the strip', async () => {
    await render();
    expect(compiled.querySelectorAll('.track').length).toBe(1);
  });

  it('should not move with "reduce motion"', async () => {
    await render({ wide: true, reducedMotion: true });
    expect(compiled.querySelectorAll('.track').length).toBe(1);
  });

  it('should follow the "reduce motion" preference while the page is open', async () => {
    const motion = await render({ wide: true });
    motion.change(true);
    await settle();
    expect(compiled.querySelectorAll('.track').length).toBe(1);

    motion.change(false);
    await settle();
    expect(compiled.querySelectorAll('.track').length).toBe(3);
  });

  it('should enlarge a photo and give the focus back to it when closed', async () => {
    await render();
    const photo = cards()[0].querySelector<HTMLButtonElement>('button.photo')!;
    photo.click();
    await settle();
    const dialog = compiled.querySelector('dialog')!;
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.querySelector('img')?.getAttribute('src')).toBe('instagram/1.jpg');

    dialog.close();
    await settle();
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(photo);
  });

  it.each<[Lang, string, string]>([
    ['en', 'Post 1 of 3', 'See more'],
    ['es', 'Publicación 1 de 3', 'Ver más'],
    ['pt-BR', 'Publicação 1 de 3', 'Ver mais'],
  ])(
    'should be in %s, but keep the captions as they are on Instagram',
    async (lang, label, more) => {
      await render({ lang, wide: true });
      expect(cards()[0].querySelector('.visually-hidden')?.textContent?.trim()).toBe(label);
      expect(cards()[1].querySelector('.more')?.textContent?.trim()).toBe(more);
      expect(cards()[0].querySelector('.caption')?.textContent).toBe('Atardecer 🌅\n#viajes');
    },
  );
});
