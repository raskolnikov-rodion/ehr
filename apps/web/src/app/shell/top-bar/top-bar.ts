import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import type { User } from '@org/models';
import {
  Avatar,
  Button,
  DemoPill,
  Icon,
  IconButton,
  type PageHeading,
  pageTitleText,
  userInitials,
} from '@org/ui';

/**
 * The banner. Signed in: the top bar on desktop (the page's title or
 * breadcrumb, the Demo pill, the user and Log out) and the app bar on mobile
 * (the logo or a back arrow, the page's mobile title, Demo and initials).
 * Signed out: the EHR lockup and the "Demo environment" pill.
 *
 * Pages set the title through `PageHeader`. The shell has no `h1`: each page
 * owns its own.
 *
 *     <header appTopBar [user]="user" [heading]="heading"
 *             (loggedOut)="…"></header>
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
  /** The signed-in user, if any. */
  readonly user = input.required<User | null>();
  /** The current page's heading, if it has set one. */
  readonly heading = input.required<PageHeading | null>();

  readonly loggedOut = output<void>();

  protected readonly initials = computed(() =>
    userInitials(this.user()?.name ?? ''),
  );

  /** The heading, ready for the template. */
  protected readonly view = computed(() => {
    const heading = this.heading();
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
}
