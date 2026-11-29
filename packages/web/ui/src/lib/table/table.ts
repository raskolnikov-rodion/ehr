import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { StyleLoader } from '../style-loader';

/** Holds the `.ehr-table` styles; see `StyleLoader`. */
@Component({
  selector: 'ehr-table-styles',
  template: '',
  styleUrl: './table.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableStyles {}

/**
 * Styles a native data table (SPEC §4 Data table). Wrap it in
 * `ehr-table-scroll` so a wide table scrolls inside its panel, never the page.
 *
 *     <div class="ehr-table-scroll">
 *       <table ehrTable cards>…</table>
 *     </div>
 *
 * Cell classes:
 * - `ehr-num`: Mono, tabular and unwrapped (numbers, NHS numbers, times).
 * - `ehr-date`: like `ehr-num`, but may wrap at 13px on mobile.
 * - `ehr-unit`: a unit after a value, in 13px muted Sans.
 * - `ehr-align-end`: right-aligned.
 * - `ehr-row-number`: the row-number pill.
 *
 * Whole-row links: give the row's main link `ehr-row-link`. Its hit area
 * covers the row; hover and keyboard focus shade the row. Don't put other
 * interactive elements in those rows.
 *
 * `cards`: below 768px, the same table shows each row as a card. The header
 * row is visually hidden, not removed, so it still names the cells. Arrange
 * each row's cells with `grid-template-areas` on `tbody tr` in the feature.
 */
@Directive({
  selector: 'table[ehrTable]',
  host: { class: 'ehr-table', '[class.ehr-table-cards]': 'cards()' },
})
export class Table {
  readonly cards = input(false, { transform: booleanAttribute });

  constructor() {
    inject(StyleLoader).load(TableStyles);
  }
}
