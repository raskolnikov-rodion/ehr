import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { MedicationOrder } from '@org/models';
import { InlineMessage } from '@org/ui';

export type Outcome =
  | { kind: 'placed'; order: MedicationOrder }
  | { kind: 'simulated'; first: MedicationOrder; retry: MedicationOrder }
  | { kind: 'error'; message: string };

/** How placing an order went. Keep it rendered: it holds a live region. */
@Component({
  selector: 'lib-order-outcome',
  imports: [InlineMessage],
  templateUrl: './order-outcome.html',
  styleUrl: './order-outcome.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderOutcome {
  readonly outcome = input<Outcome>();
  readonly sending = input(false);
  /** How many times a simulated order is in the list, once known. */
  readonly simulatedCount = input<number>();
}
