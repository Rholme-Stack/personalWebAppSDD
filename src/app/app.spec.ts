import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { FakeFirebaseGateway, provideFakeBackends } from '../testing/fake-backends';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  let gateway: FakeFirebaseGateway;

  beforeEach(async () => {
    gateway = new FakeFirebaseGateway();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideFakeBackends(gateway)],
    }).compileComponents();
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should record the visit once the app is on screen', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    expect(gateway.visits).toEqual([{ country: null, city: null }]);
  });

  it('should show the landing page at the root URL', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    expect(harness.fixture.nativeElement.querySelector('app-landing')).not.toBeNull();
    // The title Google shows (feature 011, HU-2): full name and role, in Spanish, as in index.html.
    expect(TestBed.inject(Title).getTitle()).toBe('Rodrigo Holme Lopes · Desarrollador full stack');
  });

  it('should redirect any other URL to the landing page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/cualquier/cosa');
    expect(TestBed.inject(Router).url).toBe('/');
    expect(harness.fixture.nativeElement.querySelector('app-landing')).not.toBeNull();
  });

  it('should show the login page at /login', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/login');
    expect(harness.fixture.nativeElement.querySelector('app-login')).not.toBeNull();
    expect(TestBed.inject(Title).getTitle()).toBe('Login · Rodrigo Holme');
  });

  it('should send /dashboard to the login page without a session', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/dashboard');
    expect(TestBed.inject(Router).url).toBe('/login');
    expect(harness.fixture.nativeElement.querySelector('app-dashboard')).toBeNull();
    expect(harness.fixture.nativeElement.querySelector('app-login')).not.toBeNull();
  });

  it('should show the dashboard at /dashboard to the owner', async () => {
    gateway.signedIn = true;
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/dashboard');
    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(harness.fixture.nativeElement.querySelector('app-dashboard')).not.toBeNull();
    expect(TestBed.inject(Title).getTitle()).toBe('Dashboard · Rodrigo Holme');
  });
});
