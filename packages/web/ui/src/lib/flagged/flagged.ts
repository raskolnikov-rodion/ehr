import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Pipe,
  type PipeTransform,
  ViewEncapsulation,
} from '@angular/core';
import { StyleLoader } from '../style-loader';

export interface FlaggedPart {
  readonly text: string;
  /** The value the reason quoted: show it in a `<mark class="flagged">`. */
  readonly flagged: boolean;
}

/**
 * Splits a rejection reason at its first quoted value and drops the quotes
 * (PLAN D6, TC-20). A reason with no quoted value comes back whole.
 *
 *     splitFlagged('Value "haemolysed" is not a number')
 *     // [{ text: 'Value ', flagged: false },
 *     //  { text: 'haemolysed', flagged: true },
 *     //  { text: ' is not a number', flagged: false }]
 */
export function splitFlagged(reason: string): FlaggedPart[] {
  const match = /"([^"]+)"/.exec(reason);
  if (!match) return [{ text: reason, flagged: false }];

  const before = reason.slice(0, match.index);
  const after = reason.slice(match.index + match[0].length);
  return [
    ...(before ? [{ text: before, flagged: false }] : []),
    { text: match[1], flagged: true },
    ...(after ? [{ text: after, flagged: false }] : []),
  ];
}

/** Holds the `mark.flagged` styles; see `StyleLoader`. */
@Component({
  selector: 'ehr-flagged-styles',
  template: '',
  styleUrl: './flagged.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlaggedStyles {}

/**
 * `splitFlagged` as a pipe, which also loads the `mark.flagged` styles.
 *
 * Wrap the plain parts in an element: a bare `{{ part.text }}` keeps the
 * template's line breaks as extra spaces around the flagged value.
 *
 *     @for (part of row.reason | flagged; track $index) {
 *       @if (part.flagged) {
 *         <mark class="flagged">{{ part.text }}</mark>
 *       } @else {
 *         <span>{{ part.text }}</span>
 *       }
 *     }
 */
@Pipe({ name: 'flagged' })
export class FlaggedPipe implements PipeTransform {
  constructor() {
    inject(StyleLoader).load(FlaggedStyles);
  }

  transform(reason: string): FlaggedPart[] {
    return splitFlagged(reason);
  }
}
