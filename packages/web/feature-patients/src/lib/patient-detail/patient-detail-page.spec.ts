import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { AuditEvent, PatientDetail } from '@org/models';
import { axe } from 'vitest-axe';
import { PatientDetailPage } from './patient-detail-page';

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
    userId: 'nurse-annie',
    userName: 'Nurse Annie Baines',
    role: 'nurse',
    action: 'view-patient',
    resourceType: 'Patient',
    resourceId: 'pat-001',
    patientId: 'pat-001',
  },
  {
    id: 'evt-1',
    at: '2026-11-27T09:00:00.000Z',
    userId: 'dr-gus',
    userName: 'Dr Gus Oliveira',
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

  function respondPatient(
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

  /** Answers the patient request and, if it loads, the history request. */
  function respond(
    id: string,
    body: PatientDetail | null,
    options?: { status: number; statusText: string },
  ): void {
    respondPatient(id, body, options);
    if (body) respondHistory(body.patient.id, []);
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
    expect(text('h2')).toBe('Ashworth, Margaret');
  });

  it("shows the patient's details", async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    expect(facts()).toEqual([
      ['NHS number', '999 000 0018'],
      ['Date of birth', '14 Jun 1941 (age 85)'],
      ['Sex', 'Female'],
      ['Ward', 'Ward 7 — Elderly Care'],
    ]);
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

  it('links back to the list', async () => {
    await open('pat-001');
    respond('pat-001', margaret);

    expect(
      element().querySelector('a[href="/patients"]')?.textContent,
    ).toContain('Back to patients');
  });

  it('shows a not-found message for an unknown id', async () => {
    await open('nope');
    respond('nope', null, { status: 404, statusText: 'Not Found' });

    expect(text('h2')).toBe('Patient not found');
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

    expect(text('h2')).toBe('Okonkwo, Daniel');
  });

  describe('access history', () => {
    const historyRows = () =>
      Array.from(element().querySelectorAll('.patient-history tbody tr')).map(
        (tr) =>
          Array.from(tr.querySelectorAll('td')).map((td) =>
            td.textContent?.trim(),
          ),
      );

    it('is requested only after the patient has loaded', async () => {
      await open('pat-001');

      httpTesting.expectNone('/api/audit?patientId=pat-001');

      respondPatient('pat-001', margaret);

      expect(text('#history-heading + [role="status"]')).toBe(
        'Loading access history…',
      );
      respondHistory('pat-001', margaretHistory);
    });

    it('shows when, who, role and action, in the order given', async () => {
      await open('pat-001');
      respondPatient('pat-001', margaret);
      respondHistory('pat-001', margaretHistory);

      expect(
        Array.from(element().querySelectorAll('.patient-history th')).map(
          (th) => th.textContent?.trim(),
        ),
      ).toEqual(['When', 'Who', 'Role', 'Action']);
      expect(historyRows()).toEqual([
        [
          expect.stringContaining('28 Nov 2026'),
          'Nurse Annie Baines',
          'Nurse',
          'Viewed the record',
        ],
        [
          expect.stringContaining('27 Nov 2026'),
          'Dr Gus Oliveira',
          'Doctor',
          'Viewed the record',
        ],
      ]);
    });

    it('says so when there is no history', async () => {
      await open('pat-001');
      respond('pat-001', margaret);

      expect(element().querySelector('.patient-history')).toBeNull();
      expect(element().textContent).toContain(
        'No one has accessed this record yet.',
      );
    });

    it('shows an error, but keeps the patient, if the history fails', async () => {
      await open('pat-001');
      respondPatient('pat-001', margaret);
      respondHistory('pat-001', null, {
        status: 500,
        statusText: 'Server Error',
      });

      expect(text('[role="alert"]')).toBe(
        'Could not load the access history. Please try again.',
      );
      expect(text('h2')).toBe('Ashworth, Margaret');
    });

    it('is not requested for an unknown patient', async () => {
      await open('nope');
      respondPatient('nope', null, { status: 404, statusText: 'Not Found' });

      httpTesting.expectNone((req) => req.url === '/api/audit');
      expect(element().textContent).not.toContain('Access history');
    });

    it('has no accessibility violations', async () => {
      await open('pat-001');
      respondPatient('pat-001', margaret);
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
