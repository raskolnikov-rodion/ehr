import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuditService } from './audit.service';

describe('AuditService', () => {
  let service: AuditService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuditService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it("gets a patient's access history", async () => {
    const result = firstValueFrom(service.accessHistory('pat-001'));

    const req = httpTesting.expectOne('/api/audit?patientId=pat-001');
    expect(req.request.method).toBe('GET');
    req.flush([]);

    await expect(result).resolves.toEqual([]);
  });

  it('encodes the patient id', () => {
    service.accessHistory('a&b').subscribe();

    const req = httpTesting.expectOne(
      (r) => r.url === '/api/audit' && r.params.get('patientId') === 'a&b',
    );
    expect(req.request.urlWithParams).toBe('/api/audit?patientId=a%26b');
  });
});
