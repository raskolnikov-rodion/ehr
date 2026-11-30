import { TestBed } from '@angular/core/testing';
import type { Patient } from '@org/models';
import { axe } from 'vitest-axe';
import { PatientProfile } from './patient-profile';

const margaret: Patient = {
  id: 'pat-001',
  nhsNumber: '9990000018',
  givenName: 'Margaret',
  familyName: 'Ashworth',
  dateOfBirth: '1941-06-14',
  sex: 'female',
  ward: 'Ward 7',
  allergies: ['Penicillin', 'Latex'],
};

describe('PatientProfile', () => {
  function render(changes: Partial<Patient> = {}): HTMLElement {
    const fixture = TestBed.createComponent(PatientProfile);
    fixture.componentRef.setInput('patient', { ...margaret, ...changes });
    fixture.componentRef.setInput('today', new Date(2026, 5, 13));
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const text = (element: Element, selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const facts = (element: Element) =>
    [...element.querySelectorAll('dl > div')].map((pair) => [
      text(pair, 'dt'),
      text(pair, 'dd'),
    ]);
  const alert = (element: Element) =>
    element.querySelector<HTMLElement>('.patient-allergies');

  it('shows who the patient is', () => {
    const element = render();

    expect(text(element, 'h1')).toBe('Ashworth, Margaret');
    expect(text(element, 'ehr-avatar')).toBe('AM');
    expect(text(element, '.patient-nhs')).toBe('999 000 0018');
  });

  it('shows their sex, and their age the day before their birthday', () => {
    const chips = [...render().querySelectorAll('ehr-chip')];

    expect(chips.map((chip) => chip.textContent?.trim())).toEqual([
      'Female',
      '84 years',
    ]);
  });

  it('shows their date of birth and ward', () => {
    expect(facts(render())).toEqual([
      ['Date of birth', '14 Jun 1941'],
      ['Ward', 'Ward 7'],
    ]);
  });

  it('says when they are not on a ward', () => {
    expect(facts(render({ ward: undefined }))[1]).toEqual([
      'Ward',
      'Not on a ward',
    ]);
  });

  it('lists their allergies as an alert', () => {
    const element = render();
    const items = [...element.querySelectorAll('.patient-allergies li')];

    expect(items.map((item) => item.textContent)).toEqual([
      'Penicillin',
      'Latex',
    ]);
    expect(alert(element)?.dataset['tone']).toBe('alert');
  });

  it('says there are no known allergies, in a neutral tone', () => {
    const element = render({ allergies: [] });

    expect(text(element, '.patient-allergies p')).toBe('No known allergies');
    expect(element.querySelector('.patient-allergies li')).toBeNull();
    expect(alert(element)?.dataset['tone']).toBe('neutral');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(render())).toHaveNoViolations();
    expect(await axe(render({ allergies: [] }))).toHaveNoViolations();
  });
});
