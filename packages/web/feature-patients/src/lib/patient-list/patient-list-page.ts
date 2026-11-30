import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { PatientsService } from '@org/data';
import { InlineMessage, PageHeader, Panel } from '@org/ui';
import {
  catchError,
  debounce,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
  timer,
} from 'rxjs';
import { PatientListIntro } from './patient-list-intro/patient-list-intro';
import {
  type PatientListState,
  PatientListStatus,
} from './patient-list-status/patient-list-status';
import { PatientSearch } from './patient-search/patient-search';
import { PatientTable } from './patient-table/patient-table';

export const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'lib-patient-list-page',
  imports: [
    InlineMessage,
    Panel,
    PatientListIntro,
    PatientListStatus,
    PatientSearch,
    PatientTable,
  ],
  templateUrl: './patient-list-page.html',
  styleUrl: './patient-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientListPage {
  private readonly patientsService = inject(PatientsService);

  constructor() {
    inject(PageHeader).show({ title: 'Patients' });
  }
  protected readonly today = new Date();

  protected readonly search = signal('');

  protected readonly state = toSignal(
    toObservable(this.search).pipe(
      map((search) => search.trim()),
      // Wait for typing to pause, but load the full list (or clear a search)
      // straight away.
      debounce((term) => (term ? timer(SEARCH_DEBOUNCE_MS) : of(0))),
      distinctUntilChanged(),
      switchMap((term) =>
        this.patientsService.list(term).pipe(
          map((patients): PatientListState => ({
            status: 'loaded',
            term,
            patients,
          })),
          // A 401 is handled by the auth interceptor; anything else is shown.
          catchError(() => of<PatientListState>({ status: 'error' })),
          // Each request shows loading rather than leaving the previous
          // results on screen next to a search term they don't match.
          startWith<PatientListState>({ status: 'loading' }),
        ),
      ),
      // The first value has to be synchronous for `requireSync`.
      startWith<PatientListState>({ status: 'loading' }),
    ),
    { requireSync: true },
  );

  protected readonly patients = computed(() => {
    const state = this.state();
    return state.status === 'loaded' ? state.patients : [];
  });

  /** How many patients are listed, once loaded. */
  protected readonly count = computed(() => {
    const state = this.state();
    return state.status === 'loaded' ? state.patients.length : undefined;
  });
}
