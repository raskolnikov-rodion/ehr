import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { PatientsService } from './patients.service';

describe('PatientsService', () => {
  let service: PatientsService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PatientsService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('lists all patients without a search parameter', async () => {
    const result = firstValueFrom(service.list());

    const req = httpTesting.expectOne('/api/patients');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.has('search')).toBe(false);
    req.flush([]);

    await expect(result).resolves.toEqual([]);
  });

  it('sends a trimmed search term', () => {
    service.list('  smith ').subscribe();

    const req = httpTesting.expectOne('/api/patients?search=smith');
    expect(req.request.params.get('search')).toBe('smith');
  });

  it('omits a blank search term', () => {
    service.list('   ').subscribe();

    httpTesting.expectOne('/api/patients');
  });

  it('gets one patient by id', async () => {
    const detail = { patient: { id: 'pat-001' }, observations: [] };
    const result = firstValueFrom(service.get('pat-001'));

    const req = httpTesting.expectOne('/api/patients/pat-001');
    expect(req.request.method).toBe('GET');
    req.flush(detail);

    await expect(result).resolves.toEqual(detail);
  });

  it('encodes the id', () => {
    service.get('a/b').subscribe();

    httpTesting.expectOne('/api/patients/a%2Fb');
  });
});
