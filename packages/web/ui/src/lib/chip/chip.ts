import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * Neutral for facts (sex, age); blue for doctors; teal for nurses; amber for
 * the Demo tag; red and green for status.
 */
export type ChipTone = 'neutral' | 'blue' | 'teal' | 'amber' | 'red' | 'green';

/** `sm` is the 22px role chip in timelines. */
export type ChipSize = 'md' | 'sm';

/** A small pill of text (SPEC §4 Chip). */
@Component({
  selector: 'ehr-chip',
  template: '<ng-content />',
  styleUrl: './chip.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ehr-chip',
    '[attr.data-tone]': 'tone()',
    '[attr.data-size]': 'size()',
  },
})
export class Chip {
  readonly tone = input<ChipTone>('neutral');
  readonly size = input<ChipSize>('md');
}

/**
 * The amber "Demo" pill with a dot before its text (SPEC §4 Demo pill).
 *
 *     <ehr-demo-pill>Demo environment</ehr-demo-pill>
 */
@Component({
  selector: 'ehr-demo-pill',
  template: '<ng-content />',
  styleUrl: './chip.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-demo-pill' },
})
export class DemoPill {}

/**
 * A count beside a heading. It's `aria-hidden`: announce the number another
 * way, such as the page's status region (SPEC §4 Count).
 */
@Component({
  selector: 'ehr-count',
  template: '<ng-content />',
  styleUrl: './chip.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-count', 'aria-hidden': 'true' },
})
export class Count {}
