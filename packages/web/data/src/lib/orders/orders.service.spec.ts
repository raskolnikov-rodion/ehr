import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { NewMedicationOrder } from '@org/models';
import { firstValueFrom } from 'rxjs';
import { OrdersService } from './orders.service';

const paracetamol: NewMedicationOrder = {
  drug: 'Paracetamol',
  dose: '1 g',
  route: 'Oral',
  frequency: 'Four times daily',
};

describe('OrdersService', () => {
  let service: OrdersService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrdersService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it("lists a patient's orders", async () => {
    const result = firstValueFrom(service.list('pat-001'));

    const req = httpTesting.expectOne('/api/patients/pat-001/orders');
    expect(req.request.method).toBe('GET');
    req.flush([]);

    await expect(result).resolves.toEqual([]);
  });

  it('places an order with its Idempotency-Key', async () => {
    const placed = { id: 'ord-1', patientId: 'pat-001', ...paracetamol };
    const result = firstValueFrom(
      service.create('pat-001', paracetamol, 'key-1'),
    );

    const req = httpTesting.expectOne('/api/patients/pat-001/orders');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(paracetamol);
    expect(req.request.headers.get('Idempotency-Key')).toBe('key-1');
    req.flush(placed);

    await expect(result).resolves.toEqual(placed);
  });

  it('encodes the patient id', () => {
    service.list('a/b').subscribe();

    httpTesting.expectOne('/api/patients/a%2Fb/orders');
  });
});
