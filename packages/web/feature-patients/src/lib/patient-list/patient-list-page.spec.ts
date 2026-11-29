import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Patient } from '@org/models';
import { PageHeader } from '@org/ui';
import { axe } from 'vitest-axe';
import { PatientListPage, SEARCH_DEBOUNCE_MS } from './patient-list-page';

const patients: Patient[] = [
  {
    id: 'pat-001',
    nhsNumber: '9990000018',
    givenName: 'Margaret',
    familyName: 'Ashworth',
    dateOfBirth: '1941-06-14',
    sex: 'female',
    allergies: [],
  },
  {
    id: 'pat-002',
    nhsNumber: '9990000026',
    givenName: 'Daniel',
    familyName: 'Okonkwo',
    dateOfBirth: '1978-11-02',
    sex: 'male',
    allergies: [],
  },
];

describe('PatientListPage', () => {
  let fixture: ComponentFixture<PatientListPage>;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;

  /** Runs effects and timers, then renders. */
  function settle(ms = 0): void {
    TestBed.tick();
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  }

  function type(value: string): void {
    const input = element.querySelector('input') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    settle();
  }

  // TC-8: the first cell also holds the aria-hidden initials avatar, so its
  // value is the name link's text.
  const rows = () =>
    Array.from(element.querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td')).map((td, index) =>
        (index === 0 ? td.querySelector('a') : td)?.textContent?.trim(),
      ),
    );
  const status = () =>
    element.querySelector('[role="status"]')?.textContent?.trim();

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'setInterval',
        'clearInterval',
        'Date',
      ],
    });
    vi.setSystemTime(new Date(2026, 10, 28));

    TestBed.configureTestingModule({
      imports: [PatientListPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    fixture = TestBed.createComponent(PatientListPage);
    element = fixture.nativeElement;
    httpTesting = TestBed.inject(HttpTestingController);
    settle();
  });

  afterEach(() => {
    httpTesting.verify();
    vi.useRealTimers();
  });

  function loadAll(): void {
    httpTesting.expectOne('/api/patients').flush(patients);
    settle();
  }

  it('loads every patient straight away', () => {
    expect(status()).toBe('Loading patients…');

    loadAll();

    expect(status()).toBe('2 patients');
    expect(rows()).toEqual([
      ['Ashworth, Margaret', '999 000 0018', '14 Jun 1941', '85'],
      ['Okonkwo, Daniel', '999 000 0026', '2 Nov 1978', '48'],
    ]);
  });

  it('links each row to the patient page', () => {
    loadAll();

    const link = element.querySelector('tbody a');
    expect(link?.getAttribute('href')).toBe('/patients/pat-001');
  });

  it('debounces the search and sends only the last term', () => {
    loadAll();

    type('o');
    type('ok');
    type('oko');
    settle(SEARCH_DEBOUNCE_MS - 1);
    httpTesting.expectNone(() => true);

    settle(1);
    httpTesting.expectOne('/api/patients?search=oko').flush([patients[1]]);
    settle();

    expect(rows().map(([name]) => name)).toEqual(['Okonkwo, Daniel']);
    expect(status()).toBe('1 patient');
  });

  it('shows loading, not the previous results, while a search is in flight', () => {
    loadAll();

    type('oko');
    settle(SEARCH_DEBOUNCE_MS);

    expect(status()).toBe('Loading patients…');
    expect(element.querySelector('table')).toBeNull();

    httpTesting.expectOne('/api/patients?search=oko').flush([patients[1]]);
    settle();

    expect(status()).toBe('1 patient');
    expect(rows()).toHaveLength(1);
  });

  it('shows an empty state when nothing matches', () => {
    loadAll();

    type('zzz');
    settle(SEARCH_DEBOUNCE_MS);
    httpTesting.expectOne('/api/patients?search=zzz').flush([]);
    settle();

    expect(element.querySelector('table')).toBeNull();
    expect(status()).toBe('No patients match “zzz”.');
  });

  it('reloads everyone at once when the search is cleared', () => {
    loadAll();
    type('zzz');
    settle(SEARCH_DEBOUNCE_MS);
    httpTesting.expectOne('/api/patients?search=zzz').flush([]);

    type('');

    httpTesting.expectOne('/api/patients').flush(patients);
    settle();
    expect(rows()).toHaveLength(2);
  });

  it('shows an error if the list fails to load', () => {
    httpTesting
      .expectOne('/api/patients')
      .flush(null, { status: 500, statusText: 'Server Error' });
    settle();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'Could not load patients',
    );
  });

  it("sets the shell's title", () => {
    loadAll();

    expect(TestBed.inject(PageHeader).heading()).toEqual({ title: 'Patients' });
  });

  it('has no accessibility violations', async () => {
    loadAll();
    vi.useRealTimers();

    expect(await axe(element)).toHaveNoViolations();
  });
});
