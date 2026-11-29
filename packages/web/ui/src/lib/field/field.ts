import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { Icon } from '../icon/icon';
import { StyleLoader } from '../style-loader';

/** `soft` is the filled, pill-shaped search field. */
export type FieldInputVariant = 'default' | 'soft';

/** Holds the label, input and search field styles; see `StyleLoader`. */
@Component({
  selector: 'ehr-field-styles',
  template: '',
  styleUrl: './field.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldStyles {}

/** A field's label, 6px above it (SPEC §4 Text field). */
@Directive({
  selector: 'label[ehrLabel]',
  host: { class: 'ehr-label' },
})
export class FieldLabel {
  constructor() {
    inject(StyleLoader).load(FieldStyles);
  }
}

/**
 * Styles a native text or search input (SPEC §4 Text field). An input with
 * `aria-invalid="true"` gets the error border.
 *
 *     <label ehrLabel for="drug">Drug</label>
 *     <input ehrInput id="drug" placeholder="e.g. Paracetamol" />
 */
@Directive({
  selector: 'input[ehrInput]',
  host: { class: 'ehr-input', '[attr.data-variant]': 'variant()' },
})
export class FieldInput {
  readonly variant = input<FieldInputVariant>('default');

  constructor() {
    inject(StyleLoader).load(FieldStyles);
  }
}

/**
 * Puts a search icon inside the input it wraps (SPEC §4 Search field).
 * `softOnMobile` switches to the soft variant below 768px.
 *
 *     <ehr-search-field softOnMobile>
 *       <input ehrInput type="search" id="search" />
 *     </ehr-search-field>
 */
@Component({
  selector: 'ehr-search-field',
  imports: [Icon],
  template: `
    <ehr-icon class="ehr-search-field-icon" name="search" />
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ehr-search-field',
    '[class.ehr-search-field-soft-mobile]': 'softOnMobile()',
  },
})
export class SearchField {
  readonly softOnMobile = input(false, { transform: booleanAttribute });

  constructor() {
    inject(StyleLoader).load(FieldStyles);
  }
}
