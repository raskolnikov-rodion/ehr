import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FieldInput, FieldLabel, SearchField } from '@org/ui';

/** The patient list's search box. */
@Component({
  selector: 'lib-patient-search',
  imports: [FieldInput, FieldLabel, SearchField],
  template: `
    <label ehrLabel for="patient-search">Search by name or NHS number</label>
    <ehr-search-field softOnMobile>
      <input
        #searchBox
        ehrInput
        id="patient-search"
        type="search"
        autocomplete="off"
        placeholder="Name or NHS number"
        [value]="search()"
        (input)="search.set(searchBox.value)"
      />
    </ehr-search-field>
  `,
  styleUrl: './patient-search.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientSearch {
  /** What's typed in the box. */
  readonly search = model.required<string>();
}
