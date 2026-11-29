import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import {
  type IconDefinition,
  type IconName,
  ICONS,
  type IconSize,
} from './icons';

/**
 * An icon from the registry. Decorative unless it has a `label`: then it's an
 * image with that name.
 *
 *     <ehr-icon name="search" />
 *     <ehr-icon name="alert-triangle" [size]="20" label="Warning" />
 */
@Component({
  selector: 'ehr-icon',
  template: `
    <svg
      viewBox="0 0 24 24"
      [attr.width]="size()"
      [attr.height]="size()"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="icon().strokeWidth ?? 2"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
    >
      @for (d of icon().paths; track $index) {
        <path [attr.d]="d" />
      }
    </svg>
  `,
  styleUrl: './icon.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ehr-icon',
    '[attr.aria-hidden]': 'label() ? null : "true"',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
  },
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input<IconSize>(16);
  /** Names the icon for assistive technology. Omit for decorative icons. */
  readonly label = input<string>();

  protected readonly icon = computed<IconDefinition>(() => ICONS[this.name()]);
}
