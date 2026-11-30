import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import type { NewMedicationOrder } from '@org/models';
import { Button, Chip, FieldError, FieldInput, FieldLabel } from '@org/ui';

// Plain text, as the API takes them: no drug lookup.
export const ORDER_FIELDS: readonly {
  key: keyof NewMedicationOrder;
  label: string;
  placeholder: string;
}[] = [
  { key: 'drug', label: 'Drug', placeholder: 'e.g. Paracetamol' },
  { key: 'dose', label: 'Dose', placeholder: 'e.g. 1 g' },
  { key: 'route', label: 'Route', placeholder: 'e.g. Oral' },
  { key: 'frequency', label: 'Frequency', placeholder: 'e.g. Twice daily' },
];

/**
 * The form to place an order. It's laid out for the width of an ancestor
 * container named `orders`.
 */
@Component({
  selector: 'lib-order-form',
  imports: [Button, Chip, FieldError, FieldInput, FieldLabel, FormField],
  templateUrl: './order-form.html',
  styleUrl: './order-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderForm {
  readonly order = input.required<FieldTree<NewMedicationOrder>>();
  readonly sending = input(false);

  readonly placeOrder = output<void>();
  readonly simulateRetry = output<void>();

  protected readonly fields = ORDER_FIELDS;

  protected submitted(event: Event): void {
    event.preventDefault();
    this.placeOrder.emit();
  }
}
