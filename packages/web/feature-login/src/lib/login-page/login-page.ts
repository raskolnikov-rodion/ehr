import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@org/data';
import type { User } from '@org/models';
import { InlineMessage } from '@org/ui';
import { LoginFooter } from './login-footer/login-footer';
import { LoginIntro } from './login-intro/login-intro';
import { UserPicker } from './user-picker/user-picker';

const USERS: readonly User[] = [
  { id: 'dr-nathan', name: 'Dr Nathan Harrison', role: 'doctor' },
  { id: 'nurse-ariel', name: 'Nurse Ariel Porter', role: 'nurse' },
];

@Component({
  selector: 'lib-login-page',
  imports: [InlineMessage, LoginFooter, LoginIntro, UserPicker],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly users = USERS;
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
