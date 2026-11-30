import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Observation } from '@org/models';
import { Panel, SectionHeading, Table } from '@org/ui';

/** A patient's observations, newest first, and when the last was taken. */
@Component({
  selector: 'lib-observations-panel',
  imports: [DatePipe, Panel, SectionHeading, Table],
  templateUrl: './observations-panel.html',
  styleUrl: './observations-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObservationsPanel {
  /** Newest first. */
  readonly observations = input.required<readonly Observation[]>();
}
