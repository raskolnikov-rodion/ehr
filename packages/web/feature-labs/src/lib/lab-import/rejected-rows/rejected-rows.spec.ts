import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { RejectedRows } from './rejected-rows';

describe('RejectedRows', () => {
  let element: HTMLElement;

  beforeEach(() => {
    const fixture = TestBed.createComponent(RejectedRows);
    fixture.componentRef.setInput('rejections', [
      { row: 3, reason: 'Value "haemolysed" is not a number' },
      { row: 7, reason: 'Missing value' },
    ]);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  it('shows each row number and its whole reason, without the quotes', () => {
    const cells = [...element.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('td')].map((td) => td.textContent?.trim()),
    );

    expect(cells).toEqual([
      ['3', 'Value haemolysed is not a number'],
      ['7', 'Missing value'],
    ]);
  });

  it('marks only the value a reason quotes', () => {
    const marks = [...element.querySelectorAll('mark')];

    expect(marks.map((mark) => mark.textContent)).toEqual(['haemolysed']);
  });

  it('names the table by the heading', () => {
    const id = element.querySelector('table')?.getAttribute('aria-labelledby');

    expect(element.querySelector(`#${id}`)?.textContent).toBe('Rejected rows');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
