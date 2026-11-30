import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { LabImportRejection } from '@org/models';
import { FlaggedPipe, SectionHeading, Table } from '@org/ui';

/** The rows an import couldn't use, and why. */
@Component({
  selector: 'lib-rejected-rows',
  imports: [FlaggedPipe, SectionHeading, Table],
  templateUrl: './rejected-rows.html',
  styleUrl: './rejected-rows.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RejectedRows {
  readonly rejections = input.required<readonly LabImportRejection[]>();
}
