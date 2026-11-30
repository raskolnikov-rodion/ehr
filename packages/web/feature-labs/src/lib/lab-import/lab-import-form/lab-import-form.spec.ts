import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { LabImportForm, type LabOption } from './lab-import-form';

const labA: LabOption = {
  id: 'lab-a',
  name: 'Lab A',
  format: 'CSV',
  accept: '.csv',
};
const labB: LabOption = {
  id: 'lab-b',
  name: 'Lab B',
  format: 'JSON',
  accept: '.json',
};

describe('LabImportForm', () => {
  let fixture: ComponentFixture<LabImportForm>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(LabImportForm);
    fixture.componentRef.setInput('labs', [labA, labB]);
    element = fixture.nativeElement;
    set('lab', labA);
  });

  function set(input: string, value: unknown): void {
    fixture.componentRef.setInput(input, value);
    fixture.detectChanges();
  }

  function query<E extends Element>(selector: string): E {
    const found = element.querySelector<E>(selector);
    if (!found) throw new Error(`Nothing matches ${selector}`);
    return found;
  }

  const radios = () => [
    ...element.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
  ];
  const fileInput = () => query<HTMLInputElement>('input[type="file"]');
  const exampleButton = () => query<HTMLButtonElement>('button[type="button"]');
  const importButton = () => query<HTMLButtonElement>('button[type="submit"]');
  const choice = () =>
    query('.lab-import-choice').textContent?.replace(/\s+/g, ' ').trim();

  describe('choosing a lab', () => {
    it('checks the chosen lab and asks for its format', () => {
      expect(radios().map((r) => r.checked)).toEqual([true, false]);
      expect(fileInput().accept).toBe('.csv');
      expect(element.textContent).toContain('Choose a CSV file');

      set('lab', labB);

      expect(radios().map((r) => r.checked)).toEqual([false, true]);
      expect(fileInput().accept).toBe('.json');
      expect(element.textContent).toContain('Choose a JSON file');
    });

    it('reports the lab', () => {
      const labChosen = vi.fn();
      fixture.componentInstance.labChosen.subscribe(labChosen);

      radios()[1].click();

      expect(labChosen.mock.calls).toEqual([['lab-b']]);
    });
  });

  describe('choosing a file', () => {
    function pick(files: File[]): void {
      Object.defineProperty(fileInput(), 'files', {
        value: files,
        configurable: true,
      });
      fileInput().dispatchEvent(new Event('change'));
    }

    it('reports the file, or undefined when the picker is cleared', () => {
      const fileChosen = vi.fn();
      fixture.componentInstance.fileChosen.subscribe(fileChosen);
      const file = new File(['a'], 'mine.csv');

      pick([file]);
      pick([]);

      expect(fileChosen.mock.calls).toEqual([[file], [undefined]]);
    });

    it('shows the lab alone until there is a file, then both', () => {
      expect(choice()).toBe('Lab A');
      expect(element.querySelector('.ehr-file-field-name')).toBeNull();

      set('file', { name: 'mine.csv', hint: 'Ready to import' });

      expect(choice()).toBe('Lab A · mine.csv');
      expect(query('.ehr-file-field-name').textContent).toBe('mine.csv');
      expect(query('.ehr-file-field-hint').textContent).toBe('Ready to import');
    });

    it('clears the picker before reporting that the example was chosen', () => {
      // jsdom can't give a file input a value, so watch it being set.
      const steps: string[] = [];
      Object.defineProperty(fileInput(), 'value', {
        set: (value: string) => steps.push(`value set to "${value}"`),
        configurable: true,
      });
      fixture.componentInstance.exampleChosen.subscribe(() =>
        steps.push('reported'),
      );

      exampleButton().click();

      expect(steps).toEqual(['value set to ""', 'reported']);
    });
  });

  describe('a missing file', () => {
    it('is not shown at first', () => {
      expect(element.querySelector('[role="alert"]')).toBeNull();
      expect(fileInput().hasAttribute('aria-invalid')).toBe(false);
      expect(fileInput().hasAttribute('aria-describedby')).toBe(false);
    });

    it('is announced, and described on the file input', () => {
      set('missingFile', true);

      const alert = query('[role="alert"]');
      expect(alert.textContent).toContain('Choose a file');
      expect(fileInput().getAttribute('aria-invalid')).toBe('true');
      expect(fileInput().getAttribute('aria-describedby')).toBe(alert.id);
    });
  });

  describe('importing', () => {
    it('reports the import and stops the browser submitting the form', () => {
      const importRequested = vi.fn();
      fixture.componentInstance.importRequested.subscribe(importRequested);
      const submit = new Event('submit', { cancelable: true });

      query('form').dispatchEvent(submit);

      expect(importRequested).toHaveBeenCalledOnce();
      expect(submit.defaultPrevented).toBe(true);
    });

    it('marks Import as disabled while importing, but keeps it focusable', () => {
      expect(importButton().hasAttribute('aria-disabled')).toBe(false);

      set('importing', true);

      expect(importButton().getAttribute('aria-disabled')).toBe('true');
      expect(importButton().disabled).toBe(false);
    });
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });

  it('has no accessibility violations with a missing file', async () => {
    set('missingFile', true);

    expect(await axe(element)).toHaveNoViolations();
  });
});
