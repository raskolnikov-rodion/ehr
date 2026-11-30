import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { PatientListIntro } from './patient-list-intro';

describe('PatientListIntro', () => {
  function render(count: number | undefined): HTMLElement {
    const fixture = TestBed.createComponent(PatientListIntro);
    fixture.componentRef.setInput('headingId', 'some-heading');
    fixture.componentRef.setInput('count', count);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('puts the given id on its heading', () => {
    expect(render(3).querySelector('h1')?.id).toBe('some-heading');
  });

  it('shows no count until it is known', () => {
    expect(render(undefined).querySelector('ehr-count')).toBeNull();
  });

  it.each([0, 3])('shows a count of %i', (count) => {
    expect(render(count).querySelector('ehr-count')?.textContent).toBe(
      String(count),
    );
  });

  it('has no accessibility violations', async () => {
    expect(await axe(render(3))).toHaveNoViolations();
  });
});
