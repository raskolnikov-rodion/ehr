import {
  assertInInjectionContext,
  computed,
  DestroyRef,
  inject,
  Injectable,
  signal,
} from '@angular/core';

/** A link the header shows: a breadcrumb parent or the mobile back link. */
export interface PageLink {
  readonly label: string;
  readonly link: string;
}

/** A person's name, shown as "[SURNAME], [Given]" with the capitals from CSS. */
export interface PageTitleName {
  readonly familyName: string;
  readonly givenName: string;
}

/** What the shell's header shows for the current page (SPEC §3). */
export interface PageHeading {
  /** The desktop top bar's title, or the breadcrumb's last item. */
  readonly title: string | PageTitleName;
  /** Pages above this one: on desktop, a breadcrumb before the title. */
  readonly parents?: readonly PageLink[];
  /** The mobile app bar's title. Defaults to `title`. */
  readonly mobileTitle?: string;
  /** On mobile, a back arrow in place of the logo. `label` names the arrow. */
  readonly back?: PageLink;
}

/** The title as plain text, as the mobile app bar shows it by default. */
export function pageTitleText(title: PageHeading['title']): string {
  return typeof title === 'string'
    ? title
    : `${title.familyName}, ${title.givenName}`;
}

/**
 * Lets a page set the shell's header: the desktop title or breadcrumb, and the
 * mobile title and back link. The document title stays "EHR".
 *
 * Call `show()` from a page's constructor. The heading lasts until the page is
 * destroyed, and a function keeps it in step with the page's signals:
 *
 *     inject(PageHeader).show({ title: 'Patients' });
 *
 *     inject(PageHeader).show(() => {
 *       const patient = this.patient();
 *       return patient && {
 *         title: patient,
 *         parents: [{ label: 'Patients', link: '/patients' }],
 *         mobileTitle: 'Patient record',
 *         back: { label: 'Back to patients', link: '/patients' },
 *       };
 *     });
 */
@Injectable({ providedIn: 'root' })
export class PageHeader {
  private readonly source = signal<(() => PageHeading | null) | null>(null);

  /** The current page's heading; `null` when it hasn't set one. */
  readonly heading = computed(() => this.source()?.() ?? null);

  show(heading: PageHeading | (() => PageHeading | null)): void {
    assertInInjectionContext(this.show);
    const source = typeof heading === 'function' ? heading : () => heading;
    this.source.set(source);
    // A page that replaced this one may already have set its own heading.
    inject(DestroyRef).onDestroy(() => {
      if (this.source() === source) this.source.set(null);
    });
  }
}
