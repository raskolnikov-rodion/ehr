import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { MedicationOrder, NewMedicationOrder } from '@org/models';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);

  /** A patient's medication orders, newest first. */
  list(patientId: string): Observable<MedicationOrder[]> {
    return this.http.get<MedicationOrder[]>(this.url(patientId));
  }

  /**
   * Places an order. Send the same `idempotencyKey` when retrying the same
   * order: the API then places it once, and answers every retry with it.
   */
  create(
    patientId: string,
    order: NewMedicationOrder,
    idempotencyKey: string,
  ): Observable<MedicationOrder> {
    return this.http.post<MedicationOrder>(this.url(patientId), order, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  }

  private url(patientId: string): string {
    return `/api/patients/${encodeURIComponent(patientId)}/orders`;
  }
}
