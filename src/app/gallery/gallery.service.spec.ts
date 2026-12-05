import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { GALLERY_URL, GalleryService } from './gallery.service';

const POST = { id: '1', image: 'instagram/1.jpg', caption: 'Hola', alt: null };

describe('GalleryService', () => {
  let service: GalleryService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(GalleryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should read the posts of the static gallery file', async () => {
    const posts = service.load();
    const request = http.expectOne(GALLERY_URL);
    expect(request.request.method).toBe('GET');
    request.flush({ posts: [POST] });
    expect(await posts).toEqual([POST]);
  });

  it('should ask the browser to check that the file is up to date', async () => {
    const posts = service.load();
    const request = http.expectOne(GALLERY_URL);
    expect(request.request.cache).toBe('no-cache');
    request.flush({ posts: [] });
    await posts;
  });

  it('should give an empty gallery when the file does not exist', async () => {
    const posts = service.load();
    http.expectOne(GALLERY_URL).flush('Not found', { status: 404, statusText: 'Not Found' });
    expect(await posts).toEqual([]);
  });

  it('should give an empty gallery when the file is not valid', async () => {
    const posts = service.load();
    http.expectOne(GALLERY_URL).flush({ items: [POST] });
    expect(await posts).toEqual([]);
  });

  it('should keep only the valid posts', async () => {
    const posts = service.load();
    http.expectOne(GALLERY_URL).flush({ posts: [POST, { ...POST, id: 'x' }] });
    expect(await posts).toEqual([POST]);
  });
});
