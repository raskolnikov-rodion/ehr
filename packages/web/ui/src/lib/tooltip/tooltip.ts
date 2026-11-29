import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';

/**
 * A tooltip to the right of a button or link, shown on hover and on keyboard
 * focus; Escape hides it (SPEC §4 Tooltip).
 *
 * It repeats the trigger's accessible name, so it is `aria-hidden` and never
 * announced twice. Give the trigger its own `aria-label`.
 *
 *     <button type="button" ehrIconButton label="Switch to dark theme"
 *             ehrTooltip="Switch to dark theme">…</button>
 */
@Component({
  selector: 'button[ehrTooltip], a[ehrTooltip]',
  template: `
    <ng-content />
    <span class="ehr-tooltip" aria-hidden="true">{{ text() }}</span>
  `,
  styleUrl: './tooltip.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ehr-has-tooltip',
    '[class.ehr-tooltip-dismissed]': 'dismissed()',
    '(document:keydown.escape)': 'dismissed.set(true)',
    '(pointerleave)': 'dismissed.set(false)',
    '(blur)': 'dismissed.set(false)',
  },
})
export class Tooltip {
  readonly text = input.required<string>({ alias: 'ehrTooltip' });

  /** Escape hides it until the pointer leaves or focus moves away. */
  protected readonly dismissed = signal(false);
}
