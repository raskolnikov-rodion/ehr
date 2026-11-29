import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@org/data';

interface LoginOption {
  userId: string;
  label: string;
}

@Component({
  selector: 'lib-login-page',
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly options: readonly LoginOption[] = [
    { userId: 'dr-nathan', label: 'Sign in as Dr Nathan Harrison — doctor' },
    { userId: 'nurse-ariel', label: 'Sign in as Nurse Ariel Porter — nurse' },
  ];
  protected readonly pending = signal(false);
  protected readonly error = signal(false);

  protected async signIn(userId: string): Promise<void> {
    this.pending.set(true);
    this.error.set(false);
    try {
      await this.auth.login(userId);
      await this.router.navigateByUrl('/patients');
    } catch {
      this.error.set(true);
    } finally {
      this.pending.set(false);
    }
  }
}
