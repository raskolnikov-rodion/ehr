import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Patient } from '@org/models';
import { axe } from 'vitest-axe';
import { PatientTable } from './patient-table';

@Component({
  imports: [PatientTable],
  template: `
    <h1 id="some-heading">Patients</h1>
    <lib-patient-table
      labelledBy="some-heading"
      [patients]="patients"
      [today]="today"
    />
  `,
})
class Host {
  readonly today = new Date(2026, 10, 1);
  readonly patients: Patient[] = [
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
      // Their birthday is the day after `today`.
      dateOfBirth: '1978-11-02',
      sex: 'male',
      allergies: [],
    },
  ];
}

describe('PatientTable', () => {
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  const rows = () => [...element.querySelectorAll('tbody tr')];

  it('shows each patient, in the order given, with their age today', () => {
    const cells = rows().map((row) =>
      [...row.querySelectorAll('td')].map((td, index) =>
        (index === 0 ? td.querySelector('a') : td)?.textContent?.trim(),
      ),
    );

    expect(cells).toEqual([
      ['Ashworth, Margaret', '999 000 0018', '14 Jun 1941', '85'],
      ['Okonkwo, Daniel', '999 000 0026', '2 Nov 1978', '47'],
    ]);
  });

  it('shows initials, family name first', () => {
    expect(
      rows().map((row) => row.querySelector('ehr-avatar')?.textContent?.trim()),
    ).toEqual(['AM', 'OD']);
  });

  it("links each row to the patient's record", () => {
    expect(
      rows().map((row) => row.querySelector('a')?.getAttribute('href')),
    ).toEqual(['/patients/pat-001', '/patients/pat-002']);
  });

  it('is named by the given heading', () => {
    expect(
      element.querySelector('table')?.getAttribute('aria-labelledby'),
    ).toBe('some-heading');
  });

  it('is its own scroll box, so it can run to its panel edges', () => {
    const host = element.querySelector('lib-patient-table');

    expect(host?.classList).toContain('ehr-table-scroll');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
