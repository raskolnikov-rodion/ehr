import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { LabId, LabImportResult } from '@org/models';
import { map, type Observable } from 'rxjs';

/** The example files, served with the web app from `fixtures/labs`. */
const EXAMPLE_FILES: Readonly<Record<LabId, string>> = {
  'lab-a': 'lab-a.csv',
  'lab-b': 'lab-b.json',
};

@Injectable({ providedIn: 'root' })
export class LabsService {
  private readonly http = inject(HttpClient);

  /** Sends a lab's file, as it is, to be imported. */
  importFile(labId: LabId, file: string): Observable<LabImportResult> {
    // As text, whatever the format: the API reads each lab's file itself.
    const headers = new HttpHeaders({ 'Content-Type': 'text/plain' });
    return this.http.post<LabImportResult>(
      `/api/labs/${encodeURIComponent(labId)}/import`,
      file,
      { headers },
    );
  }

  /** The example file for a lab, with a few bad rows and a duplicate. */
  exampleFile(labId: LabId): Observable<{ name: string; text: string }> {
    const name = EXAMPLE_FILES[labId];
    return this.http
      .get(`/fixtures/labs/${name}`, { responseType: 'text' })
      .pipe(map((text) => ({ name, text })));
  }
}
