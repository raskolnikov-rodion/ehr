import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { StyleLoader } from '../style-loader';

/** Holds the `.ehr-disclosure` styles; see `StyleLoader`. */
@Component({
  selector: 'ehr-disclosure-styles',
  template: '',
  styleUrl: './disclosure.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisclosureStyles {}

/**
 * Styles a native `<details>` as a collapsible panel (SPEC §4 Disclosure
 * panel). The browser keeps handling the keyboard, the open state and the
 * `toggle` event.
 *
 *     <details ehrDisclosure (toggle)="…">
 *       <summary>
 *         <ehr-icon class="ehr-disclosure-chevron" name="chevron-right" [size]="18" />
 *         <h2>Access history</h2>
 *       </summary>
 *       <div class="ehr-disclosure-body">
 *         <div class="ehr-disclosure-toolbar">
 *           <p>Last updated at 10:15:02</p>
 *           <button type="button" ehrButton size="sm">Refresh</button>
 *         </div>
 *         …
 *       </div>
 *     </details>
 */
@Directive({
  selector: 'details[ehrDisclosure]',
  host: { class: 'ehr-disclosure' },
})
export class Disclosure {
  constructor() {
    inject(StyleLoader).load(DisclosureStyles);
  }
}
