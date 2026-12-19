import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { fakeReducedMotion } from '../../../testing/browser-fakes';
import { GalleryService } from '../../gallery/gallery.service';
import { LanguageService } from '../../i18n/language.service';
import { Lang } from '../../i18n/translations';
import { Photos } from './photos';

describe('Photos', () => {
  async function render(lang: Lang) {
    fakeReducedMotion(false);
    TestBed.configureTestingModule({
      imports: [Photos],
      providers: [{ provide: GalleryService, useValue: { load: async () => [] } }],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    });
    TestBed.inject(LanguageService).setLang(lang);
    const fixture = TestBed.createComponent(Photos);
    await fixture.whenStable();
    return fixture;
  }

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('should be the #photos section', async () => {
    const compiled = (await render('en')).nativeElement as HTMLElement;
    expect(compiled.querySelector('section#photos')).not.toBeNull();
  });

  it('should put the title and the strip on a panel', async () => {
    const compiled = (await render('en')).nativeElement as HTMLElement;
    const panel = compiled.querySelector('section#photos > .panel');
    expect(panel?.querySelector('#photos-title')).toBeTruthy();
    expect(panel?.querySelector('.strip-placeholder')).toBeTruthy();
  });

  it.each<[Lang, string]>([
    ['en', 'Photos'],
    ['es', 'Fotos'],
    ['pt-BR', 'Fotos'],
  ])('should be titled in %s', async (lang, title) => {
    const compiled = (await render(lang)).nativeElement as HTMLElement;
    expect(compiled.querySelector('h2#photos-title')?.textContent?.trim()).toBe(title);
  });

  it('should hold the place of the strip until the visitor gets close (HU-1)', async () => {
    const fixture = await render('en');
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.strip-placeholder')).not.toBeNull();
    expect(compiled.querySelector('app-photo-strip')).toBeNull();

    const [strip] = await fixture.getDeferBlocks();
    await strip.render(DeferBlockState.Complete);
    expect(compiled.querySelector('app-photo-strip')).not.toBeNull();
    expect(compiled.querySelector('.strip-placeholder')).toBeNull();
  });

  it.each<[Lang, string]>([
    ['en', 'Coming soon'],
    ['es', 'Próximamente'],
    ['pt-BR', 'Em breve'],
  ])('should still say "coming soon" in %s while there are no posts', async (lang, message) => {
    const fixture = await render(lang);
    const [strip] = await fixture.getDeferBlocks();
    await strip.render(DeferBlockState.Complete);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.coming-soon')?.textContent?.trim()).toBe(message);
  });
});
