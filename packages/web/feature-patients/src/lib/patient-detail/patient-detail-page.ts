import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Placeholder so rows in the list have somewhere to go. Built in Task 4. */
@Component({
  selector: 'lib-patient-detail-page',
  imports: [RouterLink],
  template: `
    <section class="patient-detail">
      <p><a routerLink="/patients">← Back to patients</a></p>
      <p>Patient details are coming soon.</p>
    </section>
  `,
  styles: `
    .patient-detail {
      padding: 1.5rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientDetailPage {}
