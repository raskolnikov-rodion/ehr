import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Count } from '@org/ui';

/** The patient list's heading, with how many patients there are, and lead. */
@Component({
  selector: 'lib-patient-list-intro',
  imports: [Count],
  template: `
    <h1 [id]="headingId()">
      Patients
      @if (count() !== undefined) {
        <ehr-count>{{ count() }}</ehr-count>
      }
    </h1>
    <p class="patient-lead">Choose a patient to open their record.</p>
  `,
  styleUrl: './patient-list-intro.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientListIntro {
  /** The heading's `id`, for the region it names. */
  readonly headingId = input.required<string>();
  /** Shown once known. */
  readonly count = input<number>();
}
