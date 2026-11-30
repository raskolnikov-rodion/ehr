import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { PatientNotFound } from './patient-not-found';

describe('PatientNotFound', () => {
  it('creates', () => {
    const fixture = TestBed.createComponent(PatientNotFound);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.querySelector('h1')).toBeTruthy();
  });

  it('has no accessibility violations', async () => {
    const fixture = TestBed.createComponent(PatientNotFound);
    fixture.detectChanges();

    expect(await axe(fixture.nativeElement)).toHaveNoViolations();
  });
});
