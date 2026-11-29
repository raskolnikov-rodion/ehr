import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { AuditEvent, PatientDetail } from '@org/models';
import { PageHeader } from '@org/ui';
import { axe } from 'vitest-axe';
import { MedicationOrders } from '../medication-orders/medication-orders';
import { PatientDetailPage } from './patient-detail-page';

/** Stands in for the orders section, which has its own tests. */
@Component({
  selector: 'lib-medication-orders',
  template: '',
})
class MedicationOrdersStub {
  readonly patientId = input.required<string>();
}

const margaret: PatientDetail = {
  patient: {
    id: 'pat-001',
    nhsNumber: '9990000018',
    givenName: 'Margaret',
    familyName: 'Ashworth',
    dateOfBirth: '1941-06-14',
    sex: 'female',
    ward: 'Ward 7 — Elderly Care',
    allergies: ['Penicillin', 'Latex'],
  },
  observations: [
    {
      id: 'obs-2',
      patientId: 'pat-001',
      code: '8867-4',
      display: 'Heart rate',
      value: 72,
      unit: 'beats/min',
      effectiveAt: '2026-11-27T12:00:00.000Z',
      source: 'seed',
    },
    {
      id: 'obs-1',
      patientId: 'pat-001',
      code: '8310-5',
      display: 'Body temperature',
      value: 36.8,
      unit: '°C',
      effectiveAt: '2026-11-26T12:00:00.000Z',
      source: 'seed',
    },
  ],
};

const margaretHistory: AuditEvent[] = [
  {
    id: 'evt-2',
    at: '2026-11-28T10:15:30.000Z',
    userId: 'nurse-ariel',
    userName: 'Nurse Ariel Porter',
    role: 'nurse',
    action: 'view-patient',
    resourceType: 'Patient',
    resourceId: 'pat-001',
    patientId: 'pat-001',
  },
  {
    id: 'evt-1',
    at: '2026-11-27T09:00:00.000Z',
    userId: 'dr-nathan',
    userName: 'Dr Nathan Harrison',
    role: 'doctor',
    action: 'view-patient',
    resourceType: 'Patient',
    resourceId: 'pat-001',
    patientId: 'pat-001',
  },
];

const daniel: PatientDetail = {
  patient: {
    id: 'pat-002',
    nhsNumber: '9990000026',
    givenName: 'Daniel',
    familyName: 'Okonkwo',
    dateOfBirth: '1978-11-02',
    sex: 'male',
    allergies: [],
  },
  observations: [],
};

describe('PatientDetailPage', () => {
  let harness: RouterTestingHarness;
  let httpTesting: HttpTestingController;

  const element = () => harness.routeNativeElement as HTMLElement;
  const text = (selector: string) =>
    element().querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const facts = () =>
    Array.from(element().querySelectorAll('dl > div')).map((div) => [
      div.querySelector('dt')?.textContent?.trim(),
      div.querySelector('dd')?.textContent?.trim(),
    ]);

  async function open(id: string): Promise<void> {
    await harness.navigateByUrl(`/patients/${id}`);
  }

  function respond(
    id: string,
    body: PatientDetail | null,
    options?: { status: number; statusText: string },
  ): void {
    httpTesting.expectOne(`/api/patients/${id}`).flush(body, options);
    harness.detectChanges();
  }

  function respondHistory(
    patientId: string,
    body: AuditEvent[] | null,
    options?: { status: number; statusText: string },
  ): void {
    httpTesting
      .expectOne(`/api/audit?patientId=${patientId}`)
      .flush(body, options);
    harness.detectChanges();
  }

  const historyDetails = () =>
    element().querySelector<HTMLDetailsElement>('details');

  /** Opens or closes the access history, as clicking its summary would. */
  function toggleHistory(open: boolean): void {
    const details = historyDetails();
    if (!details) throw new Error('No access history on the page');
    details.open = open;
    details.dispatchEvent(new Event('toggle'));
    harness.detectChanges();
  }

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 28));

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'patients', children: [] },
          { path: 'patients/:id', component: PatientDetailPage },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    TestBed.overrideComponent(PatientDetailPage, {
      remove: { imports: [MedicationOrders] },
      add: { imports: [MedicationOrdersStub] },
    });
    httpTesting = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    httpTesting.verify();
    vi.useRealTimers();
  });

  it('shows loading until the patient arrives', async () => {
    await open('pat-001');

    expect(text('[role="status"]')).toBe('Loading patient…');

    respond('pat-001', margaret);

    expect(element().querySelector('[role="status"]')).toBeNull();
    expect(text('h1')).toBe('Ashworth, Margaret');
  });

  it("shows the patient's details", async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    expect(facts()).toEqual([
      ['Date of birth', '14 Jun 1941'],
      ['Ward', 'Ward 7 — Elderly Care'],
    ]);
    expect(text('.patient-nhs')).toBe('999 000 0018');
    expect(
      Array.from(element().querySelectorAll('.patient-chips ehr-chip')).map(
        (chip) => chip.textContent?.trim(),
      ),
    ).toEqual(['Female', '85 years']);
  });

  it('shows the allergies', async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    const allergies = Array.from(
      element().querySelectorAll('.patient-allergies li'),
    ).map((li) => li.textContent?.trim());
    expect(allergies).toEqual(['Penicillin', 'Latex']);
  });

  it('shows the observations in the order given (newest first)', async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    const rows = Array.from(element().querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td')).map((td) => td.textContent?.trim()),
    );
    expect(rows).toEqual([
      [expect.stringContaining('27 Nov 2026'), 'Heart rate', '72 beats/min'],
      [expect.stringContaining('26 Nov 2026'), 'Body temperature', '36.8 °C'],
    ]);
  });

  it('handles no ward, no allergies and no observations', async () => {
    await open('pat-002');
    respond('pat-002', daniel);

    expect(facts()).toContainEqual(['Ward', 'Not on a ward']);
    expect(text('.patient-allergies p')).toBe('No known allergies');
    expect(element().querySelector('table')).toBeNull();
    expect(element().textContent).toContain('No observations recorded.');
  });

  it("shows the patient's medication orders", async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    const orders = harness.routeDebugElement?.query(
      (el) => el.componentInstance instanceof MedicationOrdersStub,
    );
    expect(orders?.componentInstance.patientId()).toBe('pat-001');
  });

  it('links back to the list', async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    expect(TestBed.inject(PageHeader).heading()).toEqual({
      title: { familyName: 'Ashworth', givenName: 'Margaret' },
      parents: [{ label: 'Patients', link: '/patients' }],
      mobileTitle: 'Patient record',
      back: { label: 'Back to patients', link: '/patients' },
    });
  });

  it('shows a not-found message for an unknown id', async () => {
    await open('nope');
    respond('nope', null, { status: 404, statusText: 'Not Found' });

    expect(text('h1')).toBe('Patient not found');
    expect(element().querySelector('[role="alert"]')).toBeNull();
  });

  it('shows an error if the patient fails to load', async () => {
    await open('pat-001');
    respond('pat-001', null, { status: 500, statusText: 'Server Error' });

    expect(text('[role="alert"]')).toBe(
      'Could not load this patient. Please try again.',
    );
  });

  it('loads the new patient when the id changes', async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    await open('pat-002');
    respond('pat-002', daniel);

    expect(text('h1')).toBe('Okonkwo, Daniel');
  });

  describe('access history', () => {
    const historyRows = () =>
      Array.from(element().querySelectorAll('.patient-history > li')).map(
        (li) => li.textContent?.replace(/\s+/g, ' ').trim(),
      );

    it('is collapsed, and not requested, until it is opened', async () => {
      await open('pat-001');
      respond('pat-001', margaret);

      expect(historyDetails()?.open).toBe(false);
      expect(text('summary')).toBe('Access history');
      httpTesting.expectNone((req) => req.url === '/api/audit');
    });

    it('is requested when opened, showing loading until it arrives', async () => {
      await open('pat-001');
      respond('pat-001', margaret);

      toggleHistory(true);

      expect(text('details [role="status"]')).toBe('Loading access history…');
      respondHistory('pat-001', margaretHistory);
      expect(element().querySelector('details [role="status"]')).toBeNull();
    });

    it('shows when, who, role and action, in the order given', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      respondHistory('pat-001', margaretHistory);

      expect(
        element()
          .querySelector('ol.patient-history')
          ?.getAttribute('aria-label'),
      ).toBe('Access history');
      const items = historyRows();
      expect(items).toHaveLength(2);
      for (const part of [
        'Nurse Ariel Porter',
        'Nurse',
        'Viewed the record',
        '28 Nov 2026',
      ]) {
        expect(items[0]).toContain(part);
      }
      for (const part of [
        'Dr Nathan Harrison',
        'Doctor',
        'Viewed the record',
        '27 Nov 2026',
      ]) {
        expect(items[1]).toContain(part);
      }
    });

    const refreshButton = () =>
      element().querySelector<HTMLButtonElement>(
        '.patient-history-toolbar button',
      );

    it('is not requested again when it is closed and reopened', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      respondHistory('pat-001', margaretHistory);

      toggleHistory(false);
      toggleHistory(true);

      httpTesting.expectNone((req) => req.url === '/api/audit');
      expect(historyRows()).toHaveLength(2);
    });

    it('shows when it was last updated', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);

      expect(text('.patient-history-toolbar p')).toBeUndefined();

      vi.setSystemTime(new Date(2026, 10, 28, 14, 5, 9));
      respondHistory('pat-001', margaretHistory);

      expect(text('.patient-history-toolbar p')).toBe(
        'Last updated at 14:05:09',
      );
    });

    it('is requested again when refreshed', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      vi.setSystemTime(new Date(2026, 10, 28, 14, 5, 9));
      respondHistory('pat-001', margaretHistory.slice(1));

      refreshButton()?.click();
      harness.detectChanges();

      expect(text('details [role="status"]')).toBe('Loading access history…');
      expect(refreshButton()?.getAttribute('aria-disabled')).toBe('true');

      vi.setSystemTime(new Date(2026, 10, 28, 14, 7, 0));
      respondHistory('pat-001', margaretHistory);

      expect(historyRows()).toHaveLength(2);
      expect(text('.patient-history-toolbar p')).toBe(
        'Last updated at 14:07:00',
      );
      expect(refreshButton()?.hasAttribute('aria-disabled')).toBe(false);
    });

    it('ignores refreshes while a request is in flight', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);

      refreshButton()?.click();
      refreshButton()?.click();
      harness.detectChanges();

      // expectOne fails if there is more than one request.
      respondHistory('pat-001', margaretHistory);
    });

    it('can be retried with refresh after an error', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      respondHistory('pat-001', null, {
        status: 500,
        statusText: 'Server Error',
      });

      refreshButton()?.click();
      harness.detectChanges();
      respondHistory('pat-001', margaretHistory);

      expect(element().querySelector('[role="alert"]')).toBeNull();
      expect(historyRows()).toHaveLength(2);
    });

    it('has no refresh button before it is opened', async () => {
      await open('pat-001');
      respond('pat-001', margaret);

      expect(refreshButton()).toBeNull();
    });

    it('says so when there is no history', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      respondHistory('pat-001', []);

      expect(element().querySelector('.patient-history')).toBeNull();
      expect(text('.patient-history-empty')).toBe(
        'No one has accessed this record yet.',
      );
    });

    it('shows an error, but keeps the patient, if the history fails', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      respondHistory('pat-001', null, {
        status: 500,
        statusText: 'Server Error',
      });

      expect(text('[role="alert"]')).toBe(
        'Could not load the access history. Please try again.',
      );
      expect(text('h1')).toBe('Ashworth, Margaret');
    });

    it('starts collapsed again for the next patient', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      respondHistory('pat-001', margaretHistory);

      await open('pat-002');
      respond('pat-002', daniel);

      expect(historyDetails()?.open).toBe(false);
      httpTesting.expectNone((req) => req.url === '/api/audit');
    });

    it('is not shown for an unknown patient', async () => {
      await open('nope');
      respond('nope', null, { status: 404, statusText: 'Not Found' });

      expect(historyDetails()).toBeNull();
    });

    it('has no accessibility violations when open', async () => {
      await open('pat-001');
      respond('pat-001', margaret);
      toggleHistory(true);
      respondHistory('pat-001', margaretHistory);
      vi.useRealTimers();

      expect(await axe(element())).toHaveNoViolations();
    });
  });

  it('has no accessibility violations', async () => {
    await open('pat-001');
    respond('pat-001', margaret);
    vi.useRealTimers();

    expect(await axe(element())).toHaveNoViolations();
  });
});
