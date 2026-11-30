import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import type { User } from '@org/models';
import {
  Avatar,
  type AvatarTone,
  Chip,
  type ChipTone,
  Icon,
  userInitials,
} from '@org/ui';

interface UserCard extends User {
  /** The button's accessible name, which the e2e tests sign in by. */
  label: string;
  initials: string;
  tone: AvatarTone & ChipTone;
}

/** The users to sign in as, each a card that is one big button. */
@Component({
  selector: 'lib-user-picker',
  imports: [Avatar, Chip, Icon],
  templateUrl: './user-picker.html',
  styleUrl: './user-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPicker {
  readonly users = input.required<readonly User[]>();
  readonly disabled = input(false);
  /** The picked user's id. */
  readonly picked = output<string>();

  protected readonly cards = computed(() =>
    this.users().map((user): UserCard => ({
      ...user,
      label: `Sign in as ${user.name} — ${user.role}`,
      initials: userInitials(user.name),
      tone: user.role === 'nurse' ? 'teal' : 'blue',
    })),
  );
}
