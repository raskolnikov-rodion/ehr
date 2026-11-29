import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@org/data';
import {
  Avatar,
  Button,
  DemoPill,
  Icon,
  IconButton,
  PageHeader,
  pageTitleText,
  userInitials,
} from '@org/ui';

/**
 * The banner (SPEC §3). Signed in: the top bar on desktop (the page's title or
 * breadcrumb, the Demo pill, the user and Log out) and the app bar on mobile
 * (the logo or a back arrow, the page's mobile title, Demo and initials).
 * Signed out: the EHR lockup and the "Demo environment" pill.
 *
 * Pages set the title through `PageHeader`. The shell has no `h1`: each page
 * owns its own.
 *
 *     <header appTopBar></header>
 */
@Component({
  selector: 'header[appTopBar]',
  imports: [
    Avatar,
    Button,
    DemoPill,
    Icon,
    IconButton,
    NgTemplateOutlet,
    RouterLink,
  ],
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-signed-in]': 'user()' },
})
export class TopBar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly pageHeader = inject(PageHeader);

  protected readonly user = this.auth.currentUser;
  protected readonly initials = computed(() =>
    userInitials(this.user()?.name ?? ''),
  );

  /** The current page's heading, ready for the template. */
  protected readonly heading = computed(() => {
    const heading = this.pageHeader.heading();
    if (!heading) return null;
    const text = pageTitleText(heading.title);
    return {
      text,
      name: typeof heading.title === 'string' ? null : heading.title,
      parents: heading.parents ?? [],
      mobileTitle: heading.mobileTitle ?? text,
      back: heading.back,
    };
  });

  protected async logout(): Promise<void> {
    // Clears the session at once; the API call is best effort, so don't wait for it.
    void this.auth.logout();
    await this.router.navigateByUrl('/login');
  }
}
