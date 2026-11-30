import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Panel } from '@org/ui';

/** Stands in for the record when there's no such patient. */
@Component({
  selector: 'lib-patient-not-found',
  imports: [Panel],
  template: `
    <section ehrPanel aria-labelledby="patient-heading">
      <h1 id="patient-heading">Patient not found</h1>
      <p class="patient-missing">
        There is no patient with this ID. They may have been removed.
      </p>
    </section>
  `,
  styleUrl: './patient-not-found.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientNotFound {}
