import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { LabImportResult } from '@org/models';
import { firstValueFrom } from 'rxjs';
import { LabsService } from './labs.service';

describe('LabsService', () => {
  let service: LabsService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LabsService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('sends the file as plain text, whatever its format', async () => {
    const summary: LabImportResult = {
      importId: 'imp-1',
      accepted: 1,
      duplicates: 0,
      rejected: [],
    };
    const result = firstValueFrom(service.importFile('lab-b', '[{"a":1}]'));

    const req = httpTesting.expectOne('/api/labs/lab-b/import');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Content-Type')).toBe('text/plain');
    expect(req.request.body).toBe('[{"a":1}]');
    req.flush(summary);

    await expect(result).resolves.toEqual(summary);
  });

  it.each([
    ['lab-a', 'lab-a.csv'],
    ['lab-b', 'lab-b.json'],
  ] as const)("gets %s's example file as text", async (labId, name) => {
    const result = firstValueFrom(service.exampleFile(labId));

    const req = httpTesting.expectOne(`/fixtures/labs/${name}`);
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('text');
    req.flush('file contents');

    await expect(result).resolves.toEqual({ name, text: 'file contents' });
  });
});
