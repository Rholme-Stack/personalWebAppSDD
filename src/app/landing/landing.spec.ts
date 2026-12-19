import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideFakeBackends } from '../../testing/fake-backends';
import { LanguageService } from '../i18n/language.service';
import { Lang } from '../i18n/translations';
import { Landing } from './landing';

describe('Landing', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [provideRouter([]), provideFakeBackends()],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    }).compileComponents();
    TestBed.inject(LanguageService).setLang('en');
    const fixture = TestBed.createComponent(Landing);
    await fixture.whenStable();
    return fixture;
  }

  afterEach(() => localStorage.clear());

  it('should show the name as the main heading', async () => {
    const compiled = (await render()).nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent?.trim()).toBe('Rodrigo Holme');
  });

  it.each<[Lang, string]>([
    ['en', 'Full-stack developer'],
    ['es', 'Desarrollador full stack'],
    ['pt-BR', 'Programador full stack'],
  ])('should show the role being typed in %s', async (lang, role) => {
    const fixture = await render();
    TestBed.inject(LanguageService).setLang(lang);
    await fixture.whenStable();
    const typed = fixture.debugElement.query(By.css('.hero-role app-typed-role'));
    expect(typed.componentInstance.text()).toBe(role);
    expect(typed.nativeElement.querySelector('.visually-hidden').textContent).toBe(role);
  });

  it('should render the header and every section inside main', async () => {
    const compiled = (await render()).nativeElement as HTMLElement;
    expect(compiled.querySelector('app-site-header')).not.toBeNull();
    for (const selector of ['app-about-me', 'app-stack', 'app-photos']) {
      expect(compiled.querySelector(`main ${selector}`)).not.toBeNull();
    }
  });

  it.each<[Lang, string]>([
    ['en', 'This site records visits anonymously'],
    ['es', 'Esta web registra visitas de forma anónima'],
    ['pt-BR', 'Este site registra visitas de forma anônima'],
  ])('should end the page with the privacy note in %s', async (lang, start) => {
    const fixture = await render();
    TestBed.inject(LanguageService).setLang(lang);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const note = compiled.querySelector('main > .privacy-note');
    expect(note?.textContent?.trim().startsWith(start)).toBe(true);
    expect(note?.textContent).toMatch(/IP/);
    expect(compiled.querySelector('main')?.lastElementChild).toBe(note);
    expect(note?.querySelector(':scope > .panel')).not.toBeNull();
    expect(note?.closest('#photos')).toBeNull();
  });

  it('should not have a contact section or form', async () => {
    const compiled = (await render()).nativeElement as HTMLElement;
    expect(compiled.querySelector('app-contact-form')).toBeNull();
    expect(compiled.querySelector('#contact')).toBeNull();
    expect(compiled.querySelector('form')).toBeNull();
  });

  it('should make the page behind inert only while the menu is open', async () => {
    const fixture = await render();
    const compiled = fixture.nativeElement as HTMLElement;
    const main = compiled.querySelector('main') as HTMLElement;
    const menuButton = compiled.querySelector('button.menu-button') as HTMLButtonElement;
    expect(main.inert).toBe(false);

    menuButton.click();
    await fixture.whenStable();
    expect(main.inert).toBe(true);
    expect(compiled.querySelector('app-site-header')?.closest('[inert]')).toBeNull();

    menuButton.click();
    await fixture.whenStable();
    expect(main.inert).toBe(false);
  });

  it('should load the constellation later, in a deferred block outside main', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fixture = await render();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-constellation')).toBeNull();

    // The constellation first; then the Instagram strip of Photos (feature 009), also deferred.
    const blocks = await fixture.getDeferBlocks();
    expect(blocks.length).toBe(2);
    await blocks[0].render(DeferBlockState.Complete);

    expect(compiled.querySelector('app-constellation')).not.toBeNull();
    expect(compiled.querySelector('main app-constellation')).toBeNull();
    vi.restoreAllMocks();
  });
});
