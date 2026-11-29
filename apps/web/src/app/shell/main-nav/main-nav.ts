import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@org/data';
import {
  Avatar,
  Icon,
  IconButton,
  ThemeService,
  Tooltip,
  userInitials,
} from '@org/ui';

/**
 * The main navigation (SPEC §3): the dark rail on desktop, with the theme
 * button and the user's initials; the bottom tab bar on mobile, with no theme
 * control (PLAN D7). The record's `/patients/:id` keeps Patients active.
 *
 *     <nav appMainNav aria-label="Main"></nav>
 */
@Component({
  selector: 'nav[appMainNav]',
  imports: [Avatar, Icon, IconButton, RouterLink, RouterLinkActive, Tooltip],
  templateUrl: './main-nav.html',
  styleUrl: './main-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainNav {
  private readonly user = inject(AuthService).currentUser;
  protected readonly theme = inject(ThemeService);

  protected readonly initials = computed(() =>
    userInitials(this.user()?.name ?? ''),
  );
  protected readonly themeLabel = computed(() =>
    this.theme.theme() === 'dark'
      ? 'Switch to light theme'
      : 'Switch to dark theme',
  );
  protected readonly themeIcon = computed(() =>
    this.theme.theme() === 'dark' ? 'sun' : 'moon',
  );
}
