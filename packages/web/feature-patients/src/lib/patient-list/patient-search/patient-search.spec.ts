import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { PatientSearch } from './patient-search';

describe('PatientSearch', () => {
  let fixture: ComponentFixture<PatientSearch>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientSearch);
    fixture.componentRef.setInput('search', 'ash');
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  const input = () => element.querySelector('input') as HTMLInputElement;

  it('shows the search, and follows it', () => {
    expect(input().value).toBe('ash');

    fixture.componentRef.setInput('search', '');
    fixture.detectChanges();

    expect(input().value).toBe('');
  });

  it('reports what is typed, as it is', () => {
    const searchChange = vi.fn();
    fixture.componentInstance.search.subscribe(searchChange);

    input().value = ' okonkwo ';
    input().dispatchEvent(new Event('input'));

    expect(searchChange.mock.calls).toEqual([[' okonkwo ']]);
  });

  it('labels the box', () => {
    expect(input().labels?.[0].textContent).toBe(
      'Search by name or NHS number',
    );
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
