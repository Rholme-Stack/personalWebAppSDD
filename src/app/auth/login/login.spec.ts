import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FakeFirebaseGateway, provideFakeBackends } from '../../../testing/fake-backends';
import { LanguageService } from '../../i18n/language.service';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let compiled: HTMLElement;
  let gateway: FakeFirebaseGateway;
  let router: Router;

  beforeEach(async () => {
    gateway = new FakeFirebaseGateway();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideFakeBackends(gateway)],
    }).compileComponents();
    // The rest of the site is in English: the login page must stay in Spanish anyway (HU-7).
    TestBed.inject(LanguageService).setLang('en');
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(Login);
    compiled = fixture.nativeElement as HTMLElement;
    document.body.appendChild(compiled);
    await fixture.whenStable();
  });

  afterEach(() => {
    compiled.remove();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  function email() {
    return compiled.querySelector<HTMLInputElement>('#login-email')!;
  }

  function password() {
    return compiled.querySelector<HTMLInputElement>('#login-password')!;
  }

  async function fill(emailValue: string, passwordValue: string) {
    email().value = emailValue;
    email().dispatchEvent(new Event('input'));
    password().value = passwordValue;
    password().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    compiled.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
    // The submit handler waits for the sign-in, then the view updates.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  function errorOf(input: HTMLInputElement) {
    const id = input.getAttribute('aria-describedby');
    return id ? compiled.querySelector(`#${id}`)?.textContent?.trim() : undefined;
  }

  it('should be in Spanish, with the header to go back to the site', () => {
    expect(compiled.querySelector('h1')?.textContent?.trim()).toBe('Login');
    expect(compiled.querySelector('main')?.getAttribute('lang')).toBe('es');
    expect(compiled.querySelector('app-site-header')).not.toBeNull();
    expect(compiled.querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Entrar');
  });

  it('should label both fields', () => {
    expect(compiled.querySelector('label[for="login-email"]')?.textContent?.trim()).toBe('Correo');
    expect(compiled.querySelector('label[for="login-password"]')?.textContent?.trim()).toBe(
      'Contraseña',
    );
    expect(email().type).toBe('email');
    expect(email().autocomplete).toBe('username');
    expect(password().type).toBe('password');
    expect(password().autocomplete).toBe('current-password');
  });

  it('should not show errors before the first try', () => {
    expect(email().getAttribute('aria-invalid')).toBe('false');
    expect(errorOf(email())).toBeUndefined();
  });

  it('should say which fields are empty, focus the first one and send nothing', async () => {
    const signIn = vi.spyOn(gateway, 'signIn');
    await submit();
    expect(email().getAttribute('aria-invalid')).toBe('true');
    expect(errorOf(email())).toBe('Escribe tu correo.');
    expect(password().getAttribute('aria-invalid')).toBe('true');
    expect(errorOf(password())).toBe('Escribe tu contraseña.');
    expect(document.activeElement).toBe(email());
    expect(signIn).not.toHaveBeenCalled();
  });

  it('should ask for a valid email and focus it', async () => {
    const signIn = vi.spyOn(gateway, 'signIn');
    await fill('rodrigo', 'secret');
    await submit();
    expect(errorOf(email())).toBe('Escribe un correo válido, como nombre@ejemplo.com.');
    expect(password().getAttribute('aria-invalid')).toBe('false');
    expect(document.activeElement).toBe(email());
    expect(signIn).not.toHaveBeenCalled();
  });

  it('should focus the password when only the password is missing', async () => {
    await fill('rodrigo@example.com', '');
    await submit();
    expect(email().getAttribute('aria-invalid')).toBe('false');
    expect(document.activeElement).toBe(password());
  });

  it('should sign in and go to the dashboard', async () => {
    const signIn = vi.spyOn(gateway, 'signIn');
    await fill(' rodrigo@example.com ', 'secret');
    await submit();
    expect(signIn).toHaveBeenCalledWith('rodrigo@example.com', 'secret');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });

  it('should show a generic message and stay when the credentials are wrong', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(gateway, 'signIn').mockRejectedValue({ code: 'auth/invalid-credential' });
    await fill('rodrigo@example.com', 'wrong');
    await submit();
    const alert = compiled.querySelector('[role="alert"]');
    expect(alert?.textContent?.trim()).toBe('Correo o contraseña incorrectos.');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(compiled.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(
      false,
    );
  });

  it('should not let the form be sent twice while signing in', async () => {
    vi.spyOn(gateway, 'signIn').mockReturnValue(new Promise(() => {}));
    await fill('rodrigo@example.com', 'secret');
    await submit();
    expect(compiled.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
  });
});
