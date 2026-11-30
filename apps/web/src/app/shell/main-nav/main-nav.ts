import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import type { User } from '@org/models';
import {
  Avatar,
  Icon,
  IconButton,
  type Theme,
  Tooltip,
  userInitials,
} from '@org/ui';

/**
 * The main navigation: the dark rail on desktop, with the theme
 * button and the user's initials; the bottom tab bar on mobile, with no theme
 * control. The record's `/patients/:id` keeps Patients active.
 *
 *     <nav appMainNav aria-label="Main" [user]="user" [theme]="theme"
 *          (themeToggled)="…"></nav>
 */
@Component({
  selector: 'nav[appMainNav]',
  imports: [Avatar, Icon, IconButton, RouterLink, RouterLinkActive, Tooltip],
  templateUrl: './main-nav.html',
  styleUrl: './main-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainNav {
  /** The signed-in user. */
  readonly user = input.required<User>();
  readonly theme = input.required<Theme>();

  readonly themeToggled = output<void>();

  protected readonly initials = computed(() => userInitials(this.user().name));
  protected readonly themeLabel = computed(() =>
    this.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
  );
  protected readonly themeIcon = computed(() =>
    this.theme() === 'dark' ? 'sun' : 'moon',
  );
}
