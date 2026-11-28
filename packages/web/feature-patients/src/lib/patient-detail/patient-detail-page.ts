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
import { AuditService, PatientsService } from '@org/data';
import type { AuditEvent, PatientDetail } from '@org/models';
import { catchError, map, of, share, startWith, switchMap } from 'rxjs';
import { ageOn, auditActionLabel, formatNhsNumber } from '../patient-display';

type DetailState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'loaded'; detail: PatientDetail };

type HistoryState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; events: AuditEvent[] };

@Component({
  selector: 'lib-patient-detail-page',
  imports: [DatePipe, RouterLink, TitleCasePipe],
  templateUrl: './patient-detail-page.html',
  styleUrl: './patient-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientDetailPage {
  private readonly patients = inject(PatientsService);
  private readonly audit = inject(AuditService);
  private readonly today = new Date();

  private readonly state$ =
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
      share(),
    );

  protected readonly state = toSignal(this.state$, {
    initialValue: { status: 'loading' } as DetailState,
  });

  /**
   * Fetched once the patient has loaded, because that read is what records
   * the current visit: the history then includes it.
   */
  protected readonly history = toSignal(
    this.state$.pipe(
      switchMap((state) =>
        state.status === 'loaded'
          ? this.audit.accessHistory(state.detail.patient.id).pipe(
              map((events): HistoryState => ({ status: 'loaded', events })),
              catchError(() => of<HistoryState>({ status: 'error' })),
              startWith<HistoryState>({ status: 'loading' }),
            )
          : of<HistoryState>({ status: 'idle' }),
      ),
    ),
    { initialValue: { status: 'idle' } as HistoryState },
  );

  protected readonly accessHistory = computed(() => {
    const history = this.history();
    if (history.status !== 'loaded') return undefined;
    return history.events.map((event) => ({
      ...event,
      actionLabel: auditActionLabel(event.action),
    }));
  });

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
