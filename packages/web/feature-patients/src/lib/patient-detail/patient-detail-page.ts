import { DatePipe, TitleCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PatientsService } from '@org/data';
import type { PatientDetail } from '@org/models';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ageOn, formatNhsNumber } from '../patient-display';

type DetailState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'loaded'; detail: PatientDetail };

@Component({
  selector: 'lib-patient-detail-page',
  imports: [DatePipe, RouterLink, TitleCasePipe],
  templateUrl: './patient-detail-page.html',
  styleUrl: './patient-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientDetailPage {
  private readonly patients = inject(PatientsService);
  private readonly today = new Date();

  protected readonly state = toSignal(
    // The component is reused when moving between patients, so follow the id.
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('id') ?? ''),
      switchMap((id) =>
        this.patients.get(id).pipe(
          map((detail): DetailState => ({ status: 'loaded', detail })),
          // A 401 is handled by the auth interceptor; anything else is shown.
          catchError((error: unknown) =>
            of<DetailState>(
              error instanceof HttpErrorResponse && error.status === 404
                ? { status: 'not-found' }
                : { status: 'error' },
            ),
          ),
          startWith<DetailState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as DetailState },
  );

  protected readonly detail = computed(() => {
    const state = this.state();
    if (state.status !== 'loaded') return undefined;
    const { patient, observations } = state.detail;
    return {
      ...patient,
      name: `${patient.familyName}, ${patient.givenName}`,
      nhsNumber: formatNhsNumber(patient.nhsNumber),
      age: ageOn(patient.dateOfBirth, this.today),
      observations,
    };
  });
}
