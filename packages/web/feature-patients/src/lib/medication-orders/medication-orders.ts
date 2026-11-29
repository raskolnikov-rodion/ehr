import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  form,
  FormField,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { AuthService, OrdersService } from '@org/data';
import {
  Button,
  Chip,
  Count,
  FieldError,
  FieldInput,
  FieldLabel,
  InlineMessage,
  Panel,
  SectionHeading,
  Table,
} from '@org/ui';
import type { MedicationOrder, NewMedicationOrder } from '@org/models';
import { firstValueFrom } from 'rxjs';

type OrderField = keyof NewMedicationOrder;

// Plain text, as the API takes them: no drug lookup (PLAN D8).
const FIELDS: readonly {
  key: OrderField;
  label: string;
  placeholder: string;
}[] = [
  { key: 'drug', label: 'Drug', placeholder: 'e.g. Paracetamol' },
  { key: 'dose', label: 'Dose', placeholder: 'e.g. 1 g' },
  { key: 'route', label: 'Route', placeholder: 'e.g. Oral' },
  { key: 'frequency', label: 'Frequency', placeholder: 'e.g. Twice daily' },
];

const EMPTY_ORDER: NewMedicationOrder = {
  drug: '',
  dose: '',
  route: '',
  frequency: '',
};

type Outcome =
  | { kind: 'placed'; order: MedicationOrder }
  | { kind: 'simulated'; first: MedicationOrder; retry: MedicationOrder }
  | { kind: 'error'; message: string };

/**
 * A patient's medication orders. Doctors also get a form to place one.
 *
 * Every order is sent with an idempotency key, made when the form opens and
 * reused for every attempt until the order is placed. So however often an
 * order is sent (a double click, a retry after a timeout) it is placed once.
 */
@Component({
  selector: 'lib-medication-orders',
  imports: [
    Button,
    Chip,
    Count,
    DatePipe,
    FieldError,
    FieldInput,
    FieldLabel,
    FormField,
    InlineMessage,
    Panel,
    SectionHeading,
    Table,
  ],
  templateUrl: './medication-orders.html',
  styleUrl: './medication-orders.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MedicationOrders {
  readonly patientId = input.required<string>();

  private readonly ordersService = inject(OrdersService);
  private readonly currentUser = inject(AuthService).currentUser;

  protected readonly fields = FIELDS;
  protected readonly isDoctor = computed(
    () => this.currentUser()?.role === 'doctor',
  );

  protected readonly orders = rxResource<MedicationOrder[], string>({
    params: () => this.patientId(),
    stream: ({ params }) => this.ordersService.list(params),
  });

  // These start again for each patient: the page is reused between them.
  private readonly model = linkedSignal<string, NewMedicationOrder>({
    source: this.patientId,
    computation: () => ({ ...EMPTY_ORDER }),
  });
  private readonly idempotencyKey = linkedSignal<string, string>({
    source: this.patientId,
    computation: () => crypto.randomUUID(),
  });
  protected readonly outcome = linkedSignal<string, Outcome | undefined>({
    source: this.patientId,
    computation: () => undefined,
  });

  protected readonly orderForm = form(this.model, (path) => {
    for (const { key, label } of FIELDS) {
      const message = `Enter the ${label.toLowerCase()}`;
      required(path[key], { message });
      validate(path[key], ({ value }) =>
        value() && !value().trim() ? { kind: 'blank', message } : undefined,
      );
    }
  });

  protected readonly sending = signal(false);

  /** How many times the simulated order is in the list (once), once loaded. */
  protected readonly simulatedCount = computed(() => {
    const outcome = this.outcome();
    if (outcome?.kind !== 'simulated' || this.orders.isLoading()) {
      return undefined;
    }
    if (!this.orders.hasValue()) return undefined;
    return this.orders.value().filter((o) => o.id === outcome.first.id).length;
  });

  protected placeOrder(event: Event): void {
    event.preventDefault();
    void this.send({ simulateRetry: false });
  }

  /**
   * For the demo: sends the order, then sends it again with the same key, as
   * a client would after its first request timed out.
   */
  protected simulateTimeoutAndRetry(): void {
    void this.send({ simulateRetry: true });
  }

  private async send({
    simulateRetry,
  }: {
    simulateRetry: boolean;
  }): Promise<void> {
    if (this.sending()) return;
    // Set before anything is awaited, so a second click is ignored.
    this.sending.set(true);

    try {
      await submit(this.orderForm, async () => {
        const patientId = this.patientId();
        const key = this.idempotencyKey();
        const order = trimmed(this.model());
        const create = () =>
          firstValueFrom(this.ordersService.create(patientId, order, key));

        try {
          const first = await create();
          const outcome: Outcome = simulateRetry
            ? { kind: 'simulated', first, retry: await create() }
            : { kind: 'placed', order: first };

          // Placed: the next order is a new one, with a new key.
          this.idempotencyKey.set(crypto.randomUUID());
          this.model.set({ ...EMPTY_ORDER });
          this.orderForm().reset();
          this.outcome.set(outcome);
          this.orders.reload();
        } catch (error) {
          this.outcome.set({ kind: 'error', message: this.failed(error) });
        }
        return undefined;
      });
    } finally {
      this.sending.set(false);
    }
  }

  private failed(error: unknown): string {
    const status = error instanceof HttpErrorResponse ? error.status : 0;
    switch (status) {
      case 409:
        return 'This order is still being placed. Wait a moment, then try again.';
      case 422:
        // The order changed since an attempt that may have gone through. It
        // is a new order now, so it gets a new key.
        this.idempotencyKey.set(crypto.randomUUID());
        this.orders.reload();
        return 'This order was changed after an earlier attempt, which may have been placed. Check the orders above before placing it again.';
      default:
        // Same key next time, so trying again can't place it twice.
        return 'Could not place the order. Please try again: it will not be placed twice.';
    }
  }
}

function trimmed(order: NewMedicationOrder): NewMedicationOrder {
  return {
    drug: order.drug.trim(),
    dose: order.dose.trim(),
    route: order.route.trim(),
    frequency: order.frequency.trim(),
  };
}
