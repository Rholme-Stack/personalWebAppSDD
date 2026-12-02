import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SiteHeader } from '../../landing/site-header/site-header';
import { AuthService, loginErrorMessage } from '../auth.service';

type Field = 'email' | 'password';

/** Only the owner signs in; there is no sign-up. Always in Spanish (HU-7). */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, SiteHeader],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly emailInput = viewChild.required<ElementRef<HTMLInputElement>>('emailInput');
  private readonly passwordInput =
    viewChild.required<ElementRef<HTMLInputElement>>('passwordInput');

  protected readonly menuOpen = signal(false);
  protected readonly submitted = signal(false);
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  /** Errors appear after the first try, not while typing for the first time. */
  protected showError(field: Field): boolean {
    return this.submitted() && this.form.controls[field].invalid;
  }

  protected emailError(): string {
    return this.form.controls.email.hasError('required')
      ? 'Escribe tu correo.'
      : 'Escribe un correo válido, como nombre@ejemplo.com.';
  }

  protected async submit(): Promise<void> {
    if (this.sending()) {
      return;
    }
    this.submitted.set(true);
    this.error.set(null);
    if (this.form.invalid) {
      this.focusFirstError();
      return;
    }

    this.sending.set(true);
    const { email, password } = this.form.getRawValue();
    try {
      await this.auth.signIn(email.trim(), password);
      await this.router.navigateByUrl('/dashboard');
    } catch (error) {
      console.warn('Sign-in failed', error);
      this.error.set(loginErrorMessage(error));
    } finally {
      this.sending.set(false);
    }
  }

  /** After the next render, so the field is announced together with its new error. */
  private focusFirstError(): void {
    const input = this.form.controls.email.invalid ? this.emailInput() : this.passwordInput();
    afterNextRender(() => input.nativeElement.focus(), { injector: this.injector });
  }
}
