import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { AuditService, PatientsService } from '@org/data';
import type { PatientDetail } from '@org/models';
import { InlineMessage, PageHeader, type PageHeading } from '@org/ui';
import {
  catchError,
  exhaustMap,
  filter,
  map,
  merge,
  of,
  share,
  startWith,
  Subject,
  switchMap,
  take,
} from 'rxjs';
import { MedicationOrders } from '../medication-orders/medication-orders';
import {
  AccessHistory,
  type AccessHistoryState,
} from './access-history/access-history';
import { ObservationsPanel } from './observations-panel/observations-panel';
import { PatientNotFound } from './patient-not-found/patient-not-found';
import { PatientProfile } from './patient-profile/patient-profile';

type DetailState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'loaded'; detail: PatientDetail };

const PATIENTS_LINK = { label: 'Patients', link: '/patients' };
const BACK_LINK = { label: 'Back to patients', link: '/patients' };

@Component({
  selector: 'lib-patient-detail-page',
  imports: [
    AccessHistory,
    InlineMessage,
    MedicationOrders,
    ObservationsPanel,
    PatientNotFound,
    PatientProfile,
  ],
  templateUrl: './patient-detail-page.html',
  styleUrl: './patient-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientDetailPage {
  private readonly patients = inject(PatientsService);
  private readonly audit = inject(AuditService);
  protected readonly today = new Date();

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

  /** Whether the access history `<details>` is open. */
  private readonly historyOpen$ = new Subject<boolean>();
  private readonly historyRefresh$ = new Subject<void>();

  /**
   * Fetched the first time the access history is opened, then only when the
   * user asks for a refresh. Nothing is fetched until a user asks. Refreshes
   * asked for while a request is in flight are ignored.
   */
  protected readonly history = toSignal(
    this.state$.pipe(
      switchMap((state) =>
        state.status === 'loaded'
          ? merge(
              this.historyOpen$.pipe(filter(Boolean), take(1)),
              this.historyRefresh$,
            ).pipe(
              exhaustMap(() =>
                this.audit.accessHistory(state.detail.patient.id).pipe(
                  map((events): AccessHistoryState => ({
                    status: 'loaded',
                    events,
                    updatedAt: new Date(),
                  })),
                  catchError(() => of<AccessHistoryState>({ status: 'error' })),
                  startWith<AccessHistoryState>({ status: 'loading' }),
                ),
              ),
              startWith<AccessHistoryState>({ status: 'idle' }),
            )
          : of<AccessHistoryState>({ status: 'idle' }),
      ),
    ),
    { initialValue: { status: 'idle' } as AccessHistoryState },
  );

  constructor() {
    // The shell shows "Patients › [SURNAME], [Given]" on desktop, and
    // "Patient record" with a back arrow on mobile.
    inject(PageHeader).show((): PageHeading => {
      const state = this.state();
      let title: PageHeading['title'] = 'Patient record';
      if (state.status === 'loaded') {
        const { familyName, givenName } = state.detail.patient;
        title = { familyName, givenName };
      }
      if (state.status === 'not-found') title = 'Patient not found';
      return {
        title,
        parents: [PATIENTS_LINK],
        mobileTitle: 'Patient record',
        back: BACK_LINK,
      };
    });
  }

  protected historyToggled(open: boolean): void {
    this.historyOpen$.next(open);
  }

  protected refreshHistory(): void {
    this.historyRefresh$.next();
  }
}
