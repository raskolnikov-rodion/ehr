import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { MedicationOrder } from '@org/models';
import { Table } from '@org/ui';

/** The medication orders. Card rows on mobile. */
@Component({
  selector: 'lib-orders-table',
  imports: [DatePipe, Table],
  templateUrl: './orders-table.html',
  styleUrl: './orders-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-table-scroll' },
})
export class OrdersTable {
  readonly orders = input.required<readonly MedicationOrder[]>();
  /** The `id` of the heading that names the table. */
  readonly labelledBy = input.required<string>();
}
