import { TestBed } from '@angular/core/testing';
import { provideFakeBackends } from '../../../testing/fake-backends';
import { LanguageService } from '../../i18n/language.service';
import { Lang } from '../../i18n/translations';
import { TrackingService } from '../../stats/tracking.service';
import { AboutMe } from './about-me';

describe('AboutMe', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: provideFakeBackends() });
  });

  async function render(lang: Lang) {
    TestBed.inject(LanguageService).setLang(lang);
    const fixture = TestBed.createComponent(AboutMe);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => localStorage.clear());

  it('should be the #about section', async () => {
    const compiled = await render('en');
    expect(compiled.querySelector('section#about')).not.toBeNull();
  });

  it('should put the title and the content on a panel', async () => {
    const compiled = await render('en');
    const panel = compiled.querySelector('section#about > .panel');
    expect(panel).not.toBeNull();
    for (const selector of ['#about-title', '.photo', '.bio', '.social']) {
      expect(panel!.querySelector(selector)).not.toBeNull();
    }
  });

  it('should show the name', async () => {
    const compiled = await render('en');
    expect(compiled.querySelector('.name')?.textContent?.trim()).toBe('Rodrigo Holme');
  });

  it.each<[Lang, string]>([
    ['en', 'Developer'],
    ['es', 'Desarrollador'],
    ['pt-BR', 'Desenvolvedor'],
  ])('should show the role in %s', async (lang, role) => {
    const compiled = await render(lang);
    expect(compiled.querySelector('.role')?.textContent?.trim()).toBe(role);
  });

  it('should show the bio in the active language', async () => {
    const compiled = await render('es');
    expect(compiled.querySelector('.bio')?.textContent).toContain('Soy desarrollador');
  });

  it.each<[Lang, string]>([
    ['en', 'Photo of Rodrigo Holme'],
    ['es', 'Foto de Rodrigo Holme'],
    ['pt-BR', 'Foto de Rodrigo Holme'],
  ])('should describe the picture in %s', async (lang, alt) => {
    const compiled = await render(lang);
    const img = compiled.querySelector('img.photo');
    expect(img?.getAttribute('src')).toBe('images/rodrigo.webp');
    expect(img?.getAttribute('alt')).toBe(alt);
  });

  it('should link to LinkedIn, GitHub and Instagram in a new tab', async () => {
    const compiled = await render('en');
    const links = Array.from(compiled.querySelectorAll<HTMLAnchorElement>('.social a'));

    expect(links.map((a) => a.getAttribute('aria-label'))).toEqual([
      'Rodrigo Holme on LinkedIn (opens in a new tab)',
      'Rodrigo Holme on GitHub (opens in a new tab)',
      'Rodrigo Holme on Instagram (opens in a new tab)',
    ]);
    expect(links[0].getAttribute('href')).toBe('https://www.linkedin.com/in/rodrigo-holme');
    expect(links[1].getAttribute('href')).toBe('https://github.com/Rholme-Stack');
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
  });

  it('should record a click on each network without stopping the link', async () => {
    const compiled = await render('en');
    const recordClick = vi
      .spyOn(TestBed.inject(TrackingService), 'recordClick')
      .mockResolvedValue(undefined);
    const links = Array.from(compiled.querySelectorAll<HTMLAnchorElement>('.social a'));
    for (const link of links) {
      const click = new MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(click);
      expect(click.defaultPrevented).toBe(false);
    }
    expect(recordClick.mock.calls).toEqual([['linkedin'], ['github'], ['instagram']]);
    vi.restoreAllMocks();
  });

  it.each<[Lang, string]>([
    ['en', 'travel'],
    ['es', 'viajar'],
    ['pt-BR', 'viajar'],
  ])('should tell about Rodrigo in three paragraphs in %s', async (lang, word) => {
    const compiled = await render(lang);
    const paragraphs = compiled.querySelector('.bio')!.textContent!.split('\n\n');
    expect(paragraphs.length).toBe(3);
    expect(paragraphs[2]).toContain(word);
  });

  it.each<[Lang, string]>([
    ['en', 'Find me on'],
    ['es', 'Encuéntrame en'],
    ['pt-BR', 'Me encontre em'],
  ])('should title the links in %s', async (lang, title) => {
    const compiled = await render(lang);
    expect(compiled.querySelector('.social-title')?.textContent?.trim()).toBe(title);
  });

  it('should show the name of each network on its button', async () => {
    const compiled = await render('en');
    const names = Array.from(compiled.querySelectorAll('.social a'), (a) => a.textContent?.trim());
    expect(names).toEqual(['LinkedIn', 'GitHub', 'Instagram']);
  });

  it('should show the social icons at 20 px', async () => {
    const compiled = await render('en');
    const icons = Array.from(compiled.querySelectorAll('.social img'));
    expect(icons.map((img) => [img.getAttribute('width'), img.getAttribute('height')])).toEqual(
      Array(3).fill(['20', '20']),
    );
  });

  it('should translate the social link labels', async () => {
    const compiled = await render('es');
    const first = compiled.querySelector('.social a');
    expect(first?.getAttribute('aria-label')).toBe(
      'Rodrigo Holme en LinkedIn (se abre en una pestaña nueva)',
    );
  });
});
