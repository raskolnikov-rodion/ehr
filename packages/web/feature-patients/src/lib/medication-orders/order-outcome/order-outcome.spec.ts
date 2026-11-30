import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { MedicationOrder } from '@org/models';
import { axe } from 'vitest-axe';
import { OrderOutcome, type Outcome } from './order-outcome';

const order: MedicationOrder = {
  id: 'ord-1',
  patientId: 'pat-001',
  drug: 'Paracetamol',
  dose: '1 g',
  route: 'Oral',
  frequency: 'Four times daily',
  orderedBy: 'Dr Nathan Harrison',
  createdAt: '2026-11-28T09:05:00.000Z',
};

const placed: Outcome = { kind: 'placed', order };
const simulated: Outcome = {
  kind: 'simulated',
  first: order,
  retry: { ...order, id: 'ord-2' },
};
const failed: Outcome = { kind: 'error', message: 'It went wrong.' };

describe('OrderOutcome', () => {
  let fixture: ComponentFixture<OrderOutcome>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderOutcome);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  function set(inputs: {
    outcome?: Outcome;
    sending?: boolean;
    simulatedCount?: number;
  }): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  const region = () => element.querySelector('[role="status"]');
  const status = () => region()?.textContent?.trim();
  const alert = () => element.querySelector('[role="alert"]');
  const results = () =>
    [...element.querySelectorAll('.orders-simulated div')].map((pair) => [
      pair.querySelector('dt')?.textContent?.trim(),
      pair.querySelector('dd')?.textContent?.trim(),
    ]);

  it('has an empty live region before anything is placed', () => {
    expect(region()).toBeTruthy();
    expect(status()).toBe('');
    expect(alert()).toBeNull();
  });

  it('keeps the same live region as the outcome changes', () => {
    const first = region();
    for (const inputs of [
      { sending: true },
      { sending: false, outcome: placed },
      { outcome: simulated },
      { outcome: failed },
    ]) {
      set(inputs);
      expect(region()).toBe(first);
    }
  });

  it('announces that an order is being placed, over the last outcome', () => {
    set({ outcome: placed, sending: true });

    expect(status()).toBe('Placing order…');
  });

  it('announces that an order was placed', () => {
    set({ outcome: placed });

    expect(status()).toBe('Order placed.');
    expect(alert()).toBeNull();
  });

  it('compares the responses to a simulated retry', () => {
    set({ outcome: simulated, simulatedCount: 1 });

    expect(status()).toContain('with one idempotency key');
    expect(results()).toEqual([
      ['First response', 'ord-1'],
      ['Retry response', 'ord-2'],
      ['Orders with this ID', '1'],
    ]);
  });

  it('shows a placeholder until the simulated order is counted', () => {
    set({ outcome: simulated });

    expect(results()[2]).toEqual(['Orders with this ID', '…']);
  });

  it('shows a count of none, rather than the placeholder', () => {
    set({ outcome: simulated, simulatedCount: 0 });

    expect(results()[2]).toEqual(['Orders with this ID', '0']);
  });

  it('shows an error as an alert, outside the live region', () => {
    set({ outcome: failed });

    expect(alert()?.textContent?.trim()).toBe('It went wrong.');
    expect(status()).toBe('');
    expect(region()?.contains(alert())).toBe(false);
  });

  it.each([placed, simulated, failed])(
    'has no accessibility violations when $kind',
    async (outcome) => {
      set({ outcome });

      expect(await axe(element)).toHaveNoViolations();
    },
  );
});
