import { ComponentFixture, TestBed } from '@angular/core/testing';
import { installDialogPolyfill } from '../../../testing/browser-fakes';
import { LanguageService } from '../../i18n/language.service';
import { GalleryPost } from '../gallery';
import { PhotoViewer } from './photo-viewer';

const POST: GalleryPost = {
  id: '1',
  image: 'instagram/1.jpg',
  caption: 'Atardecer en la costa 🌅\nDespués de una semana larga.\n\n#viajes',
  alt: 'Playa al atardecer',
};

describe('PhotoViewer', () => {
  let fixture: ComponentFixture<PhotoViewer>;
  let compiled: HTMLElement;
  let closed: ReturnType<typeof vi.fn<() => void>>;

  async function render(post: GalleryPost | null = POST) {
    TestBed.configureTestingModule({ imports: [PhotoViewer] });
    TestBed.inject(LanguageService).setLang('es');
    fixture = TestBed.createComponent(PhotoViewer);
    compiled = fixture.nativeElement as HTMLElement;
    closed = vi.fn<() => void>();
    fixture.componentInstance.closed.subscribe(() => closed());
    fixture.componentRef.setInput('post', post);
    await fixture.whenStable();
  }

  function dialog() {
    return compiled.querySelector('dialog')!;
  }

  beforeAll(() => installDialogPolyfill());

  afterEach(() => localStorage.clear());

  it('should stay closed without a post', async () => {
    await render(null);
    expect(dialog().hasAttribute('open')).toBe(false);
  });

  it('should open as a modal with the photo and the whole caption', async () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    await render();
    expect(showModal).toHaveBeenCalled();
    expect(dialog().hasAttribute('open')).toBe(true);
    const image = dialog().querySelector('img')!;
    expect(image.getAttribute('src')).toBe('instagram/1.jpg');
    expect(image.getAttribute('alt')).toBe('Playa al atardecer');
    expect(dialog().querySelector('.caption')?.textContent).toBe(POST.caption);
    showModal.mockRestore();
  });

  it('should use the default description when Instagram gives none', async () => {
    await render({ ...POST, alt: null });
    expect(dialog().querySelector('img')?.getAttribute('alt')).toBe('Foto de Rodrigo en Instagram');
  });

  it('should have the close button first, named "Cerrar"', async () => {
    await render();
    const first = dialog().querySelector('button');
    expect(first?.getAttribute('aria-label')).toBe('Cerrar');
    first!.click();
    expect(dialog().hasAttribute('open')).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('should tell when it is closed in any way, Esc included', async () => {
    await render();
    // On Esc the browser closes the dialog itself; the component only hears "close".
    dialog().close();
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('should close when the backdrop is clicked, not when the photo is', async () => {
    await render();
    dialog().querySelector('img')!.click();
    expect(dialog().hasAttribute('open')).toBe(true);

    dialog().click();
    expect(dialog().hasAttribute('open')).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('should close when the post goes away', async () => {
    await render();
    fixture.componentRef.setInput('post', null);
    await fixture.whenStable();
    expect(dialog().hasAttribute('open')).toBe(false);
  });
});
