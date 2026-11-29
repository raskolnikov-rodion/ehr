import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { FileField } from '../file-field/file-field';
import { FieldError } from '../message/message';
import {
  SegmentedControl,
  StepLabel,
} from '../segmented-control/segmented-control';
import { FieldInput, FieldLabel, SearchField } from './field';

@Component({
  imports: [
    FieldError,
    FieldInput,
    FieldLabel,
    FileField,
    SearchField,
    SegmentedControl,
    StepLabel,
  ],
  template: `
    <label ehrLabel for="search">Search by name or NHS number</label>
    <ehr-search-field softOnMobile>
      <input
        ehrInput
        id="search"
        type="search"
        placeholder="For example Ashworth or 999 000 0018"
      />
    </ehr-search-field>

    <label ehrLabel for="drug">Drug</label>
    <input
      ehrInput
      id="drug"
      placeholder="e.g. Paracetamol"
      aria-invalid="true"
      aria-describedby="drug-error"
    />
    <p id="drug-error" ehrFieldError>Enter a drug.</p>

    <fieldset class="lab">
      <legend [ehrStepLabel]="1">Choose the lab</legend>
      <div ehrSegmentedControl>
        <label>
          <input type="radio" name="lab" value="lab-a" checked />
          Lab A <span class="ehr-segment-hint">CSV</span>
        </label>
        <label>
          <input type="radio" name="lab" value="lab-b" />
          Lab B <span class="ehr-segment-hint">JSON</span>
        </label>
      </div>
    </fieldset>

    <fieldset class="file">
      <legend [ehrStepLabel]="2">Choose a CSV file</legend>
      <ehr-file-field
        inputId="lab-file"
        [fileName]="fileName()"
        [hint]="hint()"
      >
        <input
          id="lab-file"
          type="file"
          accept=".csv"
          aria-label="Choose a CSV file"
        />
      </ehr-file-field>
    </fieldset>
  `,
})
class Host {
  readonly fileName = signal<string | null>(null);
  readonly hint = signal('');
}

describe('Fields, segmented control, step label and file field', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const get = <T extends Element = HTMLElement>(selector: string) =>
      element.querySelector(selector) as T;
    return { fixture, element, get };
  }

  describe('text and search fields', () => {
    it('styles native labels and inputs', () => {
      const { get } = render();

      expect(get('label[for="drug"]').classList).toContain('ehr-label');
      expect(get('#drug').classList).toContain('ehr-input');
      expect(get('#drug').dataset['variant']).toBe('default');
    });

    it('puts an aria-hidden search icon in the search field', () => {
      const { get } = render();
      const field = get('ehr-search-field');

      expect(field.classList).toContain('ehr-search-field-soft-mobile');
      expect(field.querySelector('ehr-icon')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
      expect(field.querySelector('input')?.id).toBe('search');
    });
  });

  describe('segmented control', () => {
    it('keeps the native radios, inside their labels', () => {
      const { element } = render();
      const radios = Array.from(
        element.querySelectorAll<HTMLInputElement>('.ehr-segmented input'),
      );

      expect(radios.map((radio) => radio.type)).toEqual(['radio', 'radio']);
      expect(radios.map((radio) => radio.closest('label') !== null)).toEqual([
        true,
        true,
      ]);
    });

    it('selects a segment when its radio is clicked', () => {
      const { element } = render();
      const [labA, labB] = Array.from(
        element.querySelectorAll<HTMLInputElement>('.ehr-segmented input'),
      );

      labB.click();

      expect(labB.checked).toBe(true);
      expect(labA.checked).toBe(false);
    });
  });

  describe('step label', () => {
    it('names the group by its title, hiding the number', () => {
      const { get } = render();
      const number = get('.lab .ehr-step-number');

      expect(number.textContent).toBe('1');
      expect(number.getAttribute('aria-hidden')).toBe('true');
      expect(get('.lab legend').textContent).toContain('Choose the lab');
    });
  });

  describe('file field', () => {
    it('offers "Choose file" until there is a file', () => {
      const { get } = render();
      const action = get<HTMLLabelElement>('.ehr-file-field-action');

      expect(action.textContent?.trim()).toBe('Choose file');
      expect(action.htmlFor).toBe('lab-file');
      expect(get('.ehr-file-field-name')).toBeNull();
    });

    it('shows the file name and hint, with "Change"', () => {
      const { fixture, get } = render();
      fixture.componentInstance.fileName.set('lab-a.csv');
      fixture.componentInstance.hint.set('Example file for Lab A');
      fixture.detectChanges();

      expect(get('.ehr-file-field-name').textContent).toBe('lab-a.csv');
      expect(get('.ehr-file-field-hint').textContent).toBe(
        'Example file for Lab A',
      );
      expect(get('.ehr-file-field-action').textContent?.trim()).toBe('Change');
    });

    it('keeps the native input as the control, its name unchanged', () => {
      const { get } = render();
      const fileInput = get<HTMLInputElement>('#lab-file');

      expect(fileInput.type).toBe('file');
      expect(fileInput.accept).toBe('.csv');
      expect(get('.ehr-file-field-action').getAttribute('aria-hidden')).toBe(
        'true',
      );
    });
  });

  it('has no accessibility violations, with or without a file', async () => {
    const { fixture, element } = render();
    await expectAccessibleInBothThemes(element);

    fixture.componentInstance.fileName.set('lab-a.csv');
    fixture.componentInstance.hint.set('Ready to import');
    fixture.detectChanges();
    await expectAccessibleInBothThemes(element);
  });
});
