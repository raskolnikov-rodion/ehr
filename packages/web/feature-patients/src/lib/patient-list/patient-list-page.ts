import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { PatientsService } from '@org/data';
import {
  Avatar,
  Count,
  FieldInput,
  FieldLabel,
  Icon,
  InlineMessage,
  PageHeader,
  Panel,
  SearchField,
  Table,
} from '@org/ui';
import type { Patient } from '@org/models';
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
import { ageOn, formatNhsNumber } from '../patient-display';

export const SEARCH_DEBOUNCE_MS = 300;

type ListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; term: string; patients: Patient[] };

@Component({
  selector: 'lib-patient-list-page',
  imports: [
    Avatar,
    Count,
    DatePipe,
    FieldInput,
    FieldLabel,
    Icon,
    InlineMessage,
    Panel,
    RouterLink,
    SearchField,
    Table,
  ],
  templateUrl: './patient-list-page.html',
  styleUrl: './patient-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientListPage {
  private readonly patients = inject(PatientsService);

  constructor() {
    inject(PageHeader).show({ title: 'Patients' });
  }
  private readonly today = new Date();

  protected readonly search = signal('');

  protected readonly state = toSignal(
    toObservable(this.search).pipe(
      map((search) => search.trim()),
      // Wait for typing to pause, but load the full list (or clear a search)
      // straight away.
      debounce((term) => (term ? timer(SEARCH_DEBOUNCE_MS) : of(0))),
      distinctUntilChanged(),
      switchMap((term) =>
        this.patients.list(term).pipe(
          map((patients): ListState => ({ status: 'loaded', term, patients })),
          // A 401 is handled by the auth interceptor; anything else is shown.
          catchError(() => of<ListState>({ status: 'error' })),
          // Each request shows loading rather than leaving the previous
          // results on screen next to a search term they don't match.
          startWith<ListState>({ status: 'loading' }),
        ),
      ),
      // The first value has to be synchronous for `requireSync`.
      startWith<ListState>({ status: 'loading' }),
    ),
    { requireSync: true },
  );

  protected readonly rows = computed(() => {
    const state = this.state();
    if (state.status !== 'loaded') return [];
    return state.patients.map((patient) => ({
      id: patient.id,
      familyName: patient.familyName,
      givenName: patient.givenName,
      initials: (patient.familyName[0] + patient.givenName[0]).toUpperCase(),
      nhsNumber: formatNhsNumber(patient.nhsNumber),
      dateOfBirth: patient.dateOfBirth,
      age: ageOn(patient.dateOfBirth, this.today),
    }));
  });

  /** Kept in a live region, so screen readers hear the result of a search. */
  protected readonly statusMessage = computed(() => {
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
}
