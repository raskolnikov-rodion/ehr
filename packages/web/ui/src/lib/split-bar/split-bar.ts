import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';

/** Accepted is success; Duplicates neutral; Rejected error. */
export type SplitTone = 'success' | 'neutral' | 'error';

export interface SplitSegment {
  readonly label: string;
  readonly count: number;
  readonly tone: SplitTone;
}

/**
 * A bar split by count, with a legend `<dl>` that carries the numbers (SPEC §4
 * Split bar with legend). The bar is `aria-hidden`; each legend pair is a
 * `<div>` holding its `<dt>` and `<dd>`.
 *
 *     <ehr-split-bar [segments]="[
 *       { label: 'Accepted', count: 8, tone: 'success' },
 *       { label: 'Duplicates', count: 1, tone: 'neutral' },
 *       { label: 'Rejected', count: 2, tone: 'error' },
 *     ]" />
 */
@Component({
  selector: 'ehr-split-bar',
  template: `
    <div class="ehr-split-bar-track" aria-hidden="true">
      @for (segment of drawn(); track segment.label) {
        <span
          [attr.data-tone]="segment.tone"
          [style.flex-grow]="segment.count"
        ></span>
      }
    </div>
    <dl class="ehr-split-bar-legend">
      @for (segment of segments(); track segment.label) {
        <div [attr.data-tone]="segment.tone">
          <dt>{{ segment.label }}</dt>
          <dd>{{ segment.count }}</dd>
        </div>
      }
    </dl>
  `,
  styleUrl: './split-bar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-split-bar' },
})
export class SplitBar {
  readonly segments = input.required<readonly SplitSegment[]>();

  /** Empty segments would still take up a gap. */
  protected readonly drawn = computed(() =>
    this.segments().filter((segment) => segment.count > 0),
  );
}
