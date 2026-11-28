import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Patient, PatientDetail } from '@org/models';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PatientsService {
  private readonly http = inject(HttpClient);

  list(search = ''): Observable<Patient[]> {
    const term = search.trim();
    const params = term ? new HttpParams().set('search', term) : undefined;
    return this.http.get<Patient[]>('/api/patients', { params });
  }

  get(id: string): Observable<PatientDetail> {
    return this.http.get<PatientDetail>(
      `/api/patients/${encodeURIComponent(id)}`,
    );
  }
}
