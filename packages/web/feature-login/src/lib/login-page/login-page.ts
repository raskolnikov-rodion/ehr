import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@org/data';
import type { Role } from '@org/models';
import {
  Avatar,
  type AvatarTone,
  Chip,
  type ChipTone,
  Icon,
  InlineMessage,
  userInitials,
} from '@org/ui';

interface LoginOption {
  userId: string;
  name: string;
  role: Role;
}

interface LoginCard extends LoginOption {
  /** The button's accessible name, which the e2e tests sign in by. */
  label: string;
  initials: string;
  tone: AvatarTone & ChipTone;
}

const OPTIONS: readonly LoginOption[] = [
  { userId: 'dr-nathan', name: 'Dr Nathan Harrison', role: 'doctor' },
  { userId: 'nurse-ariel', name: 'Nurse Ariel Porter', role: 'nurse' },
];

@Component({
  selector: 'lib-login-page',
  imports: [Avatar, Chip, Icon, InlineMessage],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly options: readonly LoginCard[] = OPTIONS.map((option) => ({
    ...option,
    label: `Sign in as ${option.name} — ${option.role}`,
    initials: userInitials(option.name),
    tone: option.role === 'nurse' ? 'teal' : 'blue',
  }));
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
