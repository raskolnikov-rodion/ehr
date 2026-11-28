import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthService } from '@org/data';
import type { MedicationOrder, NewMedicationOrder, User } from '@org/models';
import { axe } from 'vitest-axe';
import { MedicationOrders } from './medication-orders';

const doctor: User = {
  id: 'dr-nathan',
  name: 'Dr Nathan Harrison',
  role: 'doctor',
};
const nurse: User = {
  id: 'nurse-ariel',
  name: 'Nurse Ariel Porter',
  role: 'nurse',
};

const paracetamol: NewMedicationOrder = {
  drug: 'Paracetamol',
  dose: '1 g',
  route: 'Oral',
  frequency: 'Four times daily',
};

function placed(id: string, order = paracetamol): MedicationOrder {
  return {
    id,
    patientId: 'pat-001',
    ...order,
    orderedBy: 'Dr Nathan Harrison',
    createdAt: '2026-11-28T09:30:00.000Z',
  };
}

const ORDERS_URL = '/api/patients/pat-001/orders';

describe('MedicationOrders', () => {
  let fixture: ComponentFixture<MedicationOrders>;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;
  const currentUser = signal<User | null>(doctor);

  async function create(user: User = doctor): Promise<void> {
    currentUser.set(user);
    TestBed.configureTestingModule({
      imports: [MedicationOrders],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { currentUser } },
      ],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MedicationOrders);
    fixture.componentRef.setInput('patientId', 'pat-001');
    element = fixture.nativeElement;
    await settle();
  }

  afterEach(() => httpTesting.verify());

  /**
   * Lets pending work run, then renders. Not `whenStable`, which waits for
   * requests that are still open, and they are answered by hand here.
   */
  async function settle(): Promise<void> {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  }

  /** Answers the request for the orders list. */
  async function respondList(
    body: MedicationOrder[] | null,
    options?: { status: number; statusText: string },
  ): Promise<void> {
    await settle();
    httpTesting
      .expectOne({ method: 'GET', url: ORDERS_URL })
      .flush(body, options);
    await settle();
  }

  /** The order sent, once the form has sent it. */
  async function sentOrder(): Promise<TestRequest> {
    return vi.waitFor(() =>
      httpTesting.expectOne({ method: 'POST', url: ORDERS_URL }),
    );
  }

  const text = (selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();

  function button(name: string): HTMLButtonElement {
    const found = [...element.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === name,
    );
    if (!found) throw new Error(`No button named ${name}`);
    return found;
  }

  function fillIn(order: Partial<NewMedicationOrder>): void {
    for (const [key, value] of Object.entries(order)) {
      const input = element.querySelector<HTMLInputElement>(`#order-${key}`);
      if (!input) throw new Error(`No input for ${key}`);
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
  }

  const rows = () =>
    [...element.querySelectorAll('tbody tr')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => td.textContent?.trim()),
    );

  describe('the list', () => {
    it('shows loading, then the orders in the order given', async () => {
      await create(nurse);

      expect(text('[role="status"]')).toBe('Loading medication orders…');

      await respondList([
        placed('ord-2', { ...paracetamol, drug: 'Ibuprofen' }),
        placed('ord-1'),
      ]);

      expect(
        [...element.querySelectorAll('th')].map((th) => th.textContent?.trim()),
      ).toEqual([
        'Ordered',
        'Drug',
        'Dose',
        'Route',
        'Frequency',
        'Ordered by',
      ]);
      expect(rows()).toEqual([
        [
          expect.stringContaining('28 Nov 2026'),
          'Ibuprofen',
          '1 g',
          'Oral',
          'Four times daily',
          'Dr Nathan Harrison',
        ],
        [
          expect.stringContaining('28 Nov 2026'),
          'Paracetamol',
          '1 g',
          'Oral',
          'Four times daily',
          'Dr Nathan Harrison',
        ],
      ]);
    });

    it('says so when there are no orders', async () => {
      await create(nurse);
      await respondList([]);

      expect(element.querySelector('table')).toBeNull();
      expect(element.textContent).toContain('No medication orders.');
    });

    it('shows an error if the orders fail to load', async () => {
      await create(nurse);
      await respondList(null, { status: 500, statusText: 'Server Error' });

      expect(text('[role="alert"]')).toBe(
        'Could not load the medication orders. Please try again.',
      );
    });

    it('loads the orders for the next patient', async () => {
      await create(nurse);
      await respondList([placed('ord-1')]);

      fixture.componentRef.setInput('patientId', 'pat-002');
      await settle();

      httpTesting.expectOne('/api/patients/pat-002/orders').flush([]);
      await settle();
      expect(element.textContent).toContain('No medication orders.');
    });
  });

  it('has no order form for a nurse', async () => {
    await create(nurse);
    await respondList([placed('ord-1')]);

    expect(element.querySelector('form')).toBeNull();
    expect(element.textContent).not.toContain('Place order');
  });

  describe('the order form', () => {
    beforeEach(async () => {
      await create(doctor);
      await respondList([]);
    });

    it('is shown to a doctor', () => {
      expect(text('form h4')).toBe('Place an order');
      expect(
        [...element.querySelectorAll('form label')].map((l) =>
          l.textContent?.trim(),
        ),
      ).toEqual(['Drug', 'Dose', 'Route', 'Frequency']);
    });

    it('sends nothing, and says what is missing, when a field is blank', async () => {
      fillIn({ ...paracetamol, dose: '   ', frequency: '' });

      button('Place order').click();
      await settle();

      httpTesting.expectNone({ method: 'POST', url: ORDERS_URL });
      expect(
        [...element.querySelectorAll('.orders-field .orders-error')].map((p) =>
          p.textContent?.trim(),
        ),
      ).toEqual(['Enter the dose', 'Enter the frequency']);
      expect(
        element.querySelector('#order-dose')?.getAttribute('aria-describedby'),
      ).toBe('order-dose-error');
    });

    it('places the order, trimmed, with an Idempotency-Key', async () => {
      fillIn({ ...paracetamol, drug: ' Paracetamol ' });

      button('Place order').click();
      const req = await sentOrder();

      expect(req.request.body).toEqual(paracetamol);
      expect(req.request.headers.get('Idempotency-Key')).toMatch(
        /^[0-9a-f-]{36}$/,
      );
    });

    it('sends one request for a double click', async () => {
      fillIn(paracetamol);

      button('Place order').click();
      button('Place order').click();

      // expectOne fails if there is more than one request.
      (await sentOrder()).flush(placed('ord-1'));
      await respondList([placed('ord-1')]);
      expect(text('[role="status"]')).toBe('Order placed.');
      expect(element.querySelector('[role="alert"]')).toBeNull();
    });

    it('is disabled while the order is being placed, and ignores more clicks', async () => {
      fillIn(paracetamol);

      button('Place order').click();
      const req = await sentOrder();
      fixture.detectChanges();

      expect(button('Place order').getAttribute('aria-disabled')).toBe('true');
      expect(text('[role="status"]')).toBe('Placing order…');

      button('Place order').click();
      button('Simulate timeout and retry').click();
      await settle();
      httpTesting.expectNone({ method: 'POST', url: ORDERS_URL });

      req.flush(placed('ord-1'));
      await respondList([placed('ord-1')]);
      expect(button('Place order').hasAttribute('aria-disabled')).toBe(false);
    });

    it('clears the form and reloads the list once the order is placed', async () => {
      fillIn(paracetamol);

      button('Place order').click();
      (await sentOrder()).flush(placed('ord-1'));
      await respondList([placed('ord-1')]);

      expect(text('[role="status"]')).toBe('Order placed.');
      expect(rows()).toHaveLength(1);
      expect(
        element.querySelector<HTMLInputElement>('#order-drug')?.value,
      ).toBe('');
      expect(element.querySelector('.orders-field .orders-error')).toBeNull();
    });

    it('sends the same key again when retrying after a failure', async () => {
      fillIn(paracetamol);

      button('Place order').click();
      const failed = await sentOrder();
      const key = failed.request.headers.get('Idempotency-Key');
      failed.flush(null, { status: 0, statusText: 'Unknown Error' });
      await settle();

      expect(text('[role="alert"]')).toBe(
        'Could not place the order. Please try again: it will not be placed twice.',
      );

      button('Place order').click();
      const retry = await sentOrder();
      expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
      retry.flush(placed('ord-1'));
      await respondList([placed('ord-1')]);
    });

    it('uses a new key for the next order once one is placed', async () => {
      fillIn(paracetamol);
      button('Place order').click();
      const first = await sentOrder();
      first.flush(placed('ord-1'));
      await respondList([placed('ord-1')]);

      fillIn(paracetamol);
      button('Place order').click();
      const second = await sentOrder();

      expect(second.request.headers.get('Idempotency-Key')).not.toBe(
        first.request.headers.get('Idempotency-Key'),
      );
      second.flush(placed('ord-2'));
      await respondList([placed('ord-2'), placed('ord-1')]);
    });

    it('explains a 422, and uses a new key next time', async () => {
      fillIn(paracetamol);
      button('Place order').click();
      const rejected = await sentOrder();
      rejected.flush(null, { status: 422, statusText: 'Unprocessable' });
      await respondList([placed('ord-1')]);

      expect(text('[role="alert"]')).toContain(
        'This order was changed after an earlier attempt',
      );

      button('Place order').click();
      const next = await sentOrder();
      expect(next.request.headers.get('Idempotency-Key')).not.toBe(
        rejected.request.headers.get('Idempotency-Key'),
      );
      next.flush(placed('ord-2'));
      await respondList([placed('ord-2'), placed('ord-1')]);
    });

    it('simulates a timeout by sending the same order twice with one key', async () => {
      fillIn(paracetamol);

      button('Simulate timeout and retry').click();
      const first = await sentOrder();
      first.flush(placed('ord-1'));
      const retry = await sentOrder();

      expect(retry.request.body).toEqual(first.request.body);
      expect(retry.request.headers.get('Idempotency-Key')).toBe(
        first.request.headers.get('Idempotency-Key'),
      );

      // The API answers the retry with the order it already placed.
      retry.flush(placed('ord-1'));
      await respondList([placed('ord-1')]);

      const results = [...element.querySelectorAll('.orders-simulated div')];
      expect(
        results.map((div) => [
          div.querySelector('dt')?.textContent?.trim(),
          div.querySelector('dd')?.textContent?.trim(),
        ]),
      ).toEqual([
        ['First response', 'ord-1'],
        ['Retry response', 'ord-1'],
        ['Orders with this ID', '1'],
      ]);
    });

    it('has no accessibility violations', async () => {
      button('Place order').click();
      await settle();

      expect(await axe(element)).toHaveNoViolations();
    });
  });
});
