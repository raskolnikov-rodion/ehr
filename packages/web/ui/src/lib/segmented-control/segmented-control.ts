import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { StyleLoader } from '../style-loader';

/** Holds the segmented control and step label styles; see `StyleLoader`. */
@Component({
  selector: 'ehr-segmented-control-styles',
  template: '',
  styleUrl: './segmented-control.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedControlStyles {}

/**
 * Styles a group of native radios as segments (SPEC §4 Segmented control).
 * Each radio sits inside its label as an invisible layer over the whole
 * segment, so it stays the click target and arrow keys work natively. Put a
 * hint, such as the file format, in `ehr-segment-hint`.
 *
 *     <fieldset>
 *       <legend [ehrStepLabel]="1">Choose the lab</legend>
 *       <div ehrSegmentedControl>
 *         <label>
 *           <input type="radio" name="lab" value="lab-a" />
 *           Lab A <span class="ehr-segment-hint">CSV</span>
 *         </label>
 *         …
 *       </div>
 *     </fieldset>
 */
@Directive({
  selector: '[ehrSegmentedControl]',
  host: { class: 'ehr-segmented' },
})
export class SegmentedControl {
  constructor() {
    inject(StyleLoader).load(SegmentedControlStyles);
  }
}

/**
 * A numbered step title, as the `<legend>` of the step's fieldset (SPEC §4
 * Step label). The number is `aria-hidden`, so the group's name is the title.
 */
@Component({
  selector: 'legend[ehrStepLabel]',
  template: `
    <span class="ehr-step-number" aria-hidden="true">{{ step() }}</span>
    <span><ng-content /></span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-step-label' },
})
export class StepLabel {
  readonly step = input.required<number>({ alias: 'ehrStepLabel' });

  constructor() {
    inject(StyleLoader).load(SegmentedControlStyles);
  }
}
