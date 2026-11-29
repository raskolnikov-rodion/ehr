import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { StyleLoader } from '../style-loader';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';
export type ButtonSize = 'md' | 'sm';

/** Holds the `.ehr-btn` styles; see `StyleLoader`. */
@Component({
  selector: 'ehr-button-styles',
  template: '',
  styleUrl: './button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonStyles {}

/**
 * Styles a native `<button>` or `<a>` as a button, so forms, focus and tests
 * keep working with the native element (SPEC §4 Button).
 *
 *     <button type="submit" ehrButton="primary">Place order</button>
 *     <button type="button" ehrButton size="sm">Refresh</button>
 *
 * States come from the element itself:
 * - `disabled`: the dashed disabled look.
 * - `aria-disabled="true"`: busy. The variant's colours stay, a spinner shows
 *   before the label, and the button keeps keyboard focus. The component
 *   still has to ignore clicks while busy.
 */
@Directive({
  selector: 'button[ehrButton], a[ehrButton]',
  host: {
    class: 'ehr-btn',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
  },
})
export class Button {
  /** Bare `ehrButton` is tertiary. */
  readonly variant = input<ButtonVariant, ButtonVariant | ''>('tertiary', {
    alias: 'ehrButton',
    transform: (value) => value || 'tertiary',
  });
  readonly size = input<ButtonSize>('md');

  constructor() {
    inject(StyleLoader).load(ButtonStyles);
  }
}
