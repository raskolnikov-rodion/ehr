import { TestBed } from '@angular/core/testing';
import type { LabImportResult } from '@org/models';
import { axe } from 'vitest-axe';
import { LabImportSummary } from './lab-import-summary';

const result: LabImportResult = {
  importId: 'imp-1',
  accepted: 8,
  duplicates: 1,
  rejected: [
    { row: 3, reason: 'Unknown test' },
    { row: 7, reason: 'Missing value' },
  ],
};

describe('LabImportSummary', () => {
  function render(value: LabImportResult): HTMLElement {
    const fixture = TestBed.createComponent(LabImportSummary);
    fixture.componentRef.setInput('result', value);
    fixture.componentRef.setInput('fileName', 'lab-a.csv');
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const meta = (element: HTMLElement) =>
    element
      .querySelector('.lab-import-meta')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim();
  const counts = (element: HTMLElement) =>
    [...element.querySelectorAll('dl div')].map((pair) => [
      pair.querySelector('dt')?.textContent?.trim(),
      pair.querySelector('dd')?.textContent?.trim(),
    ]);

  it('names the file and totals its rows', () => {
    expect(meta(render(result))).toBe('Summary of lab-a.csv · 11 rows');
  });

  it('counts the rows that went each way', () => {
    expect(counts(render(result))).toEqual([
      ['Accepted', '8'],
      ['Duplicates', '1'],
      ['Rejected', '2'],
    ]);
  });

  it('is a region named by its heading', () => {
    const element = render(result);

    const id = element
      .querySelector('section')
      ?.getAttribute('aria-labelledby');
    expect(element.querySelector(`#${id}`)?.textContent).toBe(
      'Import finished',
    );
  });

  it('lists the rejected rows', () => {
    expect(render(result).querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('shows no list when nothing was rejected', () => {
    const element = render({ ...result, rejected: [] });

    expect(element.querySelector('lib-rejected-rows')).toBeNull();
    expect(meta(element)).toContain('9 rows');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(render(result))).toHaveNoViolations();
  });
});
