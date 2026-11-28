import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { AuditEvent } from '@org/models';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly http = inject(HttpClient);

  /** Who has accessed this patient's record, newest first. */
  accessHistory(patientId: string): Observable<AuditEvent[]> {
    const params = new HttpParams().set('patientId', patientId);
    return this.http.get<AuditEvent[]>('/api/audit', { params });
  }
}
