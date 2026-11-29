import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { StyleLoader } from '../style-loader';

/** `chrome` is for the dark rail; `default` for everywhere else. */
export type IconButtonTone = 'default' | 'chrome';

/** Holds the `.ehr-icon-btn` styles; see `StyleLoader`. */
@Component({
  selector: 'ehr-icon-button-styles',
  template: '',
  styleUrl: './icon-button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconButtonStyles {}

/**
 * A 44px round button holding only an icon (SPEC §4 Icon button). The label
 * is required: it becomes the `aria-label`.
 *
 *     <a routerLink="/patients" ehrIconButton label="Back to patients">
 *       <ehr-icon name="arrow-left" [size]="20" />
 *     </a>
 */
@Directive({
  selector: 'button[ehrIconButton], a[ehrIconButton]',
  host: {
    class: 'ehr-icon-btn',
    '[attr.data-tone]': 'tone()',
    '[attr.aria-label]': 'label()',
  },
})
export class IconButton {
  readonly label = input.required<string>();
  readonly tone = input<IconButtonTone>('default');

  constructor() {
    inject(StyleLoader).load(IconButtonStyles);
  }
}
