import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { Patient } from '@org/models';
import { axe } from 'vitest-axe';
import {
  type PatientListState,
  PatientListStatus,
} from './patient-list-status';

const patient: Patient = {
  id: 'pat-001',
  nhsNumber: '9990000018',
  givenName: 'Margaret',
  familyName: 'Ashworth',
  dateOfBirth: '1941-06-14',
  sex: 'female',
  allergies: [],
};

const loaded = (count: number, term = ''): PatientListState => ({
  status: 'loaded',
  term,
  patients: Array.from({ length: count }, () => patient),
});

describe('PatientListStatus', () => {
  let fixture: ComponentFixture<PatientListStatus>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientListStatus);
    element = fixture.nativeElement;
  });

  function show(state: PatientListState): void {
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();
  }

  const status = () => element.querySelector('[role="status"]');

  it.each<[string, PatientListState, string]>([
    ['loading', { status: 'loading' }, 'Loading patients…'],
    ['an error, which is shown elsewhere', { status: 'error' }, ''],
    ['no patients', loaded(0), 'No patients.'],
    ['no matches', loaded(0, 'zzz'), 'No patients match “zzz”.'],
    ['one patient', loaded(1), '1 patient'],
    ['several patients', loaded(3), '3 patients'],
  ])('announces %s', (_, state, message) => {
    show(state);

    expect(status()?.textContent).toBe(message);
  });

  it('shows the order beside the count, outside the live region', () => {
    show(loaded(3));

    expect(element.textContent?.trim()).toBe(
      '3 patients, sorted by surname A to Z',
    );
    expect(status()?.textContent).not.toContain('sorted');
  });

  it.each<[string, PatientListState]>([
    ['loading', { status: 'loading' }],
    ['an error', { status: 'error' }],
    ['an empty list', loaded(0)],
  ])('shows no order for %s', (_, state) => {
    show(state);

    expect(element.textContent).not.toContain('sorted');
  });

  it('keeps the same live region as the state changes', () => {
    show({ status: 'loading' });
    const region = status();
    show({ status: 'error' });
    expect(status()).toBe(region);
    show(loaded(1));

    expect(status()).toBe(region);
  });

  it.each<[string, PatientListState]>([
    ['loading', { status: 'loading' }],
    ['an error', { status: 'error' }],
    ['an empty list', loaded(0)],
    ['several patients', loaded(3)],
  ])('has no accessibility violations for %s', async (_, state) => {
    show(state);

    expect(await axe(element)).toHaveNoViolations();
  });
});
