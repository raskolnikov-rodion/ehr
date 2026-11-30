import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { MedicationOrder } from '@org/models';
import { axe } from 'vitest-axe';
import { OrdersTable } from './orders-table';

@Component({
  imports: [OrdersTable],
  template: `
    <h2 id="some-heading">Medication orders</h2>
    <lib-orders-table labelledBy="some-heading" [orders]="orders" />
  `,
})
class Host {
  readonly orders: MedicationOrder[] = [
    {
      id: 'ord-2',
      patientId: 'pat-001',
      drug: 'Paracetamol',
      dose: '1 g',
      route: 'Oral',
      frequency: 'Four times daily',
      orderedBy: 'Dr Nathan Harrison',
      createdAt: '2026-11-28T09:05:00.000Z',
    },
    {
      id: 'ord-1',
      patientId: 'pat-001',
      drug: 'Bisoprolol',
      dose: '2.5 mg',
      route: 'Oral',
      frequency: 'Once daily',
      orderedBy: 'Dr Someone Else',
      createdAt: '2026-11-27T15:30:00.000Z',
    },
  ];
}

describe('OrdersTable', () => {
  let element: HTMLElement;

  beforeEach(() => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  it('shows each order under its headers, in the order given', () => {
    const cells = [...element.querySelectorAll('tr')].map((row) =>
      [...row.querySelectorAll('th, td')].map((cell) =>
        cell.textContent?.trim(),
      ),
    );

    expect(cells).toEqual([
      ['Drug', 'Dose', 'Route', 'Frequency', 'Ordered', 'Ordered by'],
      [
        'Paracetamol',
        '1 g',
        'Oral',
        'Four times daily',
        '28 Nov 2026, 09:05',
        'Dr Nathan Harrison',
      ],
      [
        'Bisoprolol',
        '2.5 mg',
        'Oral',
        'Once daily',
        '27 Nov 2026, 15:30',
        'Dr Someone Else',
      ],
    ]);
  });

  it('is named by the given heading', () => {
    expect(
      element.querySelector('table')?.getAttribute('aria-labelledby'),
    ).toBe('some-heading');
  });

  it('is its own scroll box, so it can run to its panel edges', () => {
    const host = element.querySelector('lib-orders-table');

    expect(host?.classList).toContain('ehr-table-scroll');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
