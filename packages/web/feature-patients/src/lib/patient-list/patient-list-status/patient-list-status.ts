import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import type { Patient } from '@org/models';

export type PatientListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; term: string; patients: Patient[] };

/** Says how many patients are listed, and in what order. */
@Component({
  selector: 'lib-patient-list-status',
  template: `
    <!-- Only the status text is live; the sort note isn't announced. -->
    <p>
      <span role="status">{{ message() }}</span>
      @if (sorted()) {
        <span>, sorted by surname A to Z</span>
      }
    </p>
  `,
  styleUrl: './patient-list-status.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientListStatus {
  readonly state = input.required<PatientListState>();

  /** Kept in a live region, so screen readers hear the result of a search. */
  protected readonly message = computed(() => {
    const state = this.state();
    switch (state.status) {
      case 'loading':
        return 'Loading patients…';
      case 'error':
        return '';
      case 'loaded': {
        const count = state.patients.length;
        if (count === 0) {
          return state.term
            ? `No patients match “${state.term}”.`
            : 'No patients.';
        }
        return count === 1 ? '1 patient' : `${count} patients`;
      }
    }
  });

  protected readonly sorted = computed(() => {
    const state = this.state();
    return state.status === 'loaded' && state.patients.length > 0;
  });
}
