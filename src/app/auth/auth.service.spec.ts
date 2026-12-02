import { TestBed } from '@angular/core/testing';
import { FakeFirebaseGateway, provideFakeBackends } from '../../testing/fake-backends';
import { AuthService, loginErrorMessage } from './auth.service';

describe('AuthService', () => {
  let gateway: FakeFirebaseGateway;

  function create(setUp?: (fake: FakeFirebaseGateway) => void) {
    gateway = new FakeFirebaseGateway();
    setUp?.(gateway);
    TestBed.configureTestingModule({ providers: provideFakeBackends(gateway) });
    return TestBed.inject(AuthService);
  }

  it('should be unknown until Firebase says whether there is a session', () => {
    const auth = create((fake) =>
      vi.spyOn(fake, 'watchUser').mockReturnValue(new Promise(() => {})),
    );
    expect(auth.status()).toBe('unknown');
  });

  it('should follow the session that Firebase reports', async () => {
    const auth = create();
    expect(await auth.isSignedIn()).toBe(false);
    expect(auth.status()).toBe('signedOut');

    gateway.emit(true);
    expect(auth.status()).toBe('signedIn');
    expect(await auth.isSignedIn()).toBe(true);

    gateway.emit(false);
    expect(auth.status()).toBe('signedOut');
  });

  it('should find an existing session when the app starts', async () => {
    const auth = create((fake) => (fake.signedIn = true));
    expect(await auth.isSignedIn()).toBe(true);
    expect(auth.status()).toBe('signedIn');
  });

  it('should wait for Firebase before saying whether there is a session', async () => {
    let report!: (signedIn: boolean) => void;
    const auth = create((fake) =>
      vi.spyOn(fake, 'watchUser').mockImplementation(async (callback) => {
        report = callback;
      }),
    );
    const answer = auth.isSignedIn();
    await Promise.resolve();
    report(true);
    expect(await answer).toBe(true);
  });

  it('should count as signed out when Firebase cannot be loaded', async () => {
    const auth = create((fake) =>
      vi.spyOn(fake, 'watchUser').mockRejectedValue(new Error('offline')),
    );
    expect(await auth.isSignedIn()).toBe(false);
    expect(auth.status()).toBe('signedOut');
  });

  it('should sign in with the email and password and be signed in right away', async () => {
    const auth = create();
    const signIn = vi.spyOn(gateway, 'signIn');
    await auth.signIn('rodrigo@example.com', 'secret');
    expect(signIn).toHaveBeenCalledWith('rodrigo@example.com', 'secret');
    expect(auth.status()).toBe('signedIn');
  });

  it('should pass on a failed sign-in and stay signed out', async () => {
    const auth = create();
    const failure = { code: 'auth/invalid-credential' };
    vi.spyOn(gateway, 'signIn').mockRejectedValue(failure);
    await expect(auth.signIn('rodrigo@example.com', 'wrong')).rejects.toBe(failure);
    expect(auth.status()).toBe('signedOut');
  });

  it('should sign out', async () => {
    const auth = create((fake) => (fake.signedIn = true));
    const signOut = vi.spyOn(gateway, 'signOut');
    await auth.signOut();
    expect(signOut).toHaveBeenCalled();
    expect(auth.status()).toBe('signedOut');
  });
});

describe('loginErrorMessage', () => {
  it.each([
    'auth/invalid-credential',
    'auth/wrong-password',
    'auth/user-not-found',
    'auth/invalid-email',
    'auth/user-disabled',
  ])('should not reveal which field failed (%s)', (code) => {
    expect(loginErrorMessage({ code })).toBe('Correo o contraseña incorrectos.');
  });

  it('should ask to wait after too many attempts', () => {
    expect(loginErrorMessage({ code: 'auth/too-many-requests' })).toBe(
      'Demasiados intentos. Espera unos minutos y vuelve a probar.',
    );
  });

  it('should say when there is no connection', () => {
    expect(loginErrorMessage({ code: 'auth/network-request-failed' })).toBe(
      'No se pudo conectar. Comprueba la conexión y vuelve a probar.',
    );
  });

  it('should fall back to the generic message for anything else', () => {
    expect(loginErrorMessage(new Error('boom'))).toBe('Correo o contraseña incorrectos.');
    expect(loginErrorMessage(undefined)).toBe('Correo o contraseña incorrectos.');
  });
});
