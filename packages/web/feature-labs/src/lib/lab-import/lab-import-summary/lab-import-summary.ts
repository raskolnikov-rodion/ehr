import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import type { LabImportResult } from '@org/models';
import { Icon, Panel, SplitBar, type SplitSegment } from '@org/ui';
import { RejectedRows } from '../rejected-rows/rejected-rows';

/** A finished import: how many rows went where, and the rejected ones. */
@Component({
  selector: 'lib-lab-import-summary',
  imports: [Icon, Panel, RejectedRows, SplitBar],
  templateUrl: './lab-import-summary.html',
  styleUrl: './lab-import-summary.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabImportSummary {
  readonly result = input.required<LabImportResult>();
  readonly fileName = input.required<string>();

  protected readonly segments = computed((): SplitSegment[] => {
    const { accepted, duplicates, rejected } = this.result();
    return [
      { label: 'Accepted', count: accepted, tone: 'success' },
      { label: 'Duplicates', count: duplicates, tone: 'neutral' },
      { label: 'Rejected', count: rejected.length, tone: 'error' },
    ];
  });

  protected readonly total = computed(() =>
    this.segments().reduce((sum, segment) => sum + segment.count, 0),
  );
}
