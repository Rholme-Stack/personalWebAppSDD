import { Injectable, inject, signal } from '@angular/core';
import { FirebaseGateway } from '../firebase/firebase.gateway';

/** 'unknown' until Firebase says whether the owner has a session in this tab. */
export type AuthStatus = 'unknown' | 'signedOut' | 'signedIn';

/**
 * The owner's session. There is no public sign-up: any session is the owner's as far as the
 * interface goes, and the Firestore rules check the UID before giving any data (HU-3).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly gateway = inject(FirebaseGateway);
  private readonly current = signal<AuthStatus>('unknown');
  private readonly known: Promise<void>;

  readonly status = this.current.asReadonly();

  constructor() {
    let markKnown!: () => void;
    this.known = new Promise((resolve) => (markKnown = resolve));
    this.gateway
      .watchUser((signedIn) => {
        this.current.set(signedIn ? 'signedIn' : 'signedOut');
        markKnown();
      })
      .catch(() => {
        // Firebase could not be downloaded: nobody can be signed in.
        this.current.set('signedOut');
        markKnown();
      });
  }

  /** Waits until the status is known. */
  async isSignedIn(): Promise<boolean> {
    await this.known;
    return this.current() === 'signedIn';
  }

  /** Rejects with the Firebase error; loginErrorMessage turns it into text. */
  async signIn(email: string, password: string): Promise<void> {
    await this.gateway.signIn(email, password);
    // Do not wait for Firebase's notice: the guard of the dashboard asks right after this.
    this.current.set('signedIn');
  }

  async signOut(): Promise<void> {
    await this.gateway.signOut();
    this.current.set('signedOut');
  }
}

/** Never says whether the email or the password was wrong (HU-3). */
export function loginErrorMessage(error: unknown): string {
  const code = (error as { code?: unknown } | null | undefined)?.code;
  switch (code) {
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
    case 'auth/network-request-failed':
      return 'No se pudo conectar. Comprueba la conexión y vuelve a probar.';
    default:
      return 'Correo o contraseña incorrectos.';
  }
}
