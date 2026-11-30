import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { LabImportIntro } from './lab-import-intro';

describe('LabImportIntro', () => {
  it('creates', () => {
    const fixture = TestBed.createComponent(LabImportIntro);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.querySelector('h1')).toBeTruthy();
  });

  it('has no accessibility violations', async () => {
    const fixture = TestBed.createComponent(LabImportIntro);
    fixture.detectChanges();

    expect(await axe(fixture.nativeElement)).toHaveNoViolations();
  });
});
