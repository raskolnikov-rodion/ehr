import express from 'express';
import request from 'supertest';
import { InMemoryAuditRepository } from '@org/audit';
import { USERS } from '@org/auth';
import type { MedicationOrder, NewMedicationOrder, User } from '@org/models';
import { InMemoryPatientsRepository, seedPatients } from '@org/patients';
import { InMemoryIdempotencyStore } from './idempotency-store';
import {
  InMemoryOrdersRepository,
  type OrdersRepository,
} from './orders-repository';
import { ordersRouter, validateNewOrder } from './orders-router';

const [doctor, nurse] = USERS;

const paracetamol: NewMedicationOrder = {
  drug: 'Paracetamol',
  dose: '1 g',
  route: 'Oral',
  frequency: 'Four times daily',
};

function setUp({
  orders = new InMemoryOrdersRepository(),
}: { orders?: OrdersRepository } = {}) {
  const audit = new InMemoryAuditRepository();
  let user: User = doctor;
  const app = express()
    .use(express.json())
    // Stands in for requireAuth.
    .use((req, _res, next) => {
      req.user = user;
      next();
    })
    .use(
      '/api/patients/:id/orders',
      ordersRouter(
        new InMemoryPatientsRepository(seedPatients()),
        orders,
        new InMemoryIdempotencyStore(),
        audit,
      ),
    );

  const placeOrder = (
    body: unknown,
    /** `null` sends no key. */
    key: string | null = 'key-1',
    patientId = 'pat-001',
  ) => {
    const req = request(app).post(`/api/patients/${patientId}/orders`);
    if (key !== null) req.set('Idempotency-Key', key);
    return req.send(body as object);
  };

  const listOrders = (patientId = 'pat-001') =>
    request(app).get(`/api/patients/${patientId}/orders`);

  const signInAs = (next: User) => {
    user = next;
  };

  return { audit, orders, placeOrder, listOrders, signInAs };
}

describe('ordersRouter', () => {
  describe('POST', () => {
    it('places an order', async () => {
      const { orders, placeOrder } = setUp();

      const res = await placeOrder(paracetamol);

      expect(res.status).toBe(201);
      expect(res.body).toEqual({
        id: expect.stringMatching(/^ord-/),
        patientId: 'pat-001',
        ...paracetamol,
        orderedBy: 'Dr Nathan Harrison',
        createdAt: expect.any(String),
      });
      expect(await orders.listByPatient('pat-001')).toEqual([res.body]);
    });

    it('records a create-order audit event for the patient', async () => {
      const { audit, placeOrder } = setUp();

      const res = await placeOrder(paracetamol);

      expect(audit.list({ patientId: 'pat-001' })).toEqual([
        expect.objectContaining({
          userId: 'dr-nathan',
          action: 'create-order',
          resourceType: 'MedicationOrder',
          resourceId: res.body.id,
          patientId: 'pat-001',
        }),
      ]);
    });

    it('returns 403 for a nurse, and places nothing', async () => {
      const { audit, orders, placeOrder, signInAs } = setUp();
      signInAs(nurse);

      const res = await placeOrder(paracetamol);

      expect(res.status).toBe(403);
      expect(await orders.listByPatient('pat-001')).toEqual([]);
      expect(audit.list({})).toEqual([]);
    });

    it('returns 404 for an unknown patient', async () => {
      const { placeOrder } = setUp();

      const res = await placeOrder(paracetamol, 'key-1', 'nope');

      expect(res.status).toBe(404);
    });

    it.each([
      [{ ...paracetamol, drug: undefined }, 'Missing drug'],
      [{ ...paracetamol, dose: '  ' }, 'Missing dose'],
      [{ ...paracetamol, route: 5 }, 'Missing route'],
      [{}, 'Missing drug, dose, route, frequency'],
      [[paracetamol], 'Missing drug, dose, route, frequency'],
    ])('returns 400 for the invalid body %j', async (body, message) => {
      const { orders, placeOrder } = setUp();

      const res = await placeOrder(body);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message });
      expect(await orders.listByPatient('pat-001')).toEqual([]);
    });

    it('trims the fields and ignores any others', async () => {
      const { placeOrder } = setUp();

      const res = await placeOrder({
        ...paracetamol,
        drug: '  Paracetamol ',
        orderedBy: 'Someone else',
      });

      expect(res.body).toMatchObject({
        drug: 'Paracetamol',
        orderedBy: 'Dr Nathan Harrison',
      });
    });

    describe('Idempotency-Key', () => {
      it.each([[null], ['   ']])(
        'returns 400 when it is %j, and places nothing',
        async (key) => {
          const { orders, placeOrder } = setUp();

          const res = await placeOrder(paracetamol, key);

          expect(res.status).toBe(400);
          expect(res.body).toEqual({
            message: 'An Idempotency-Key header is required',
          });
          expect(await orders.listByPatient('pat-001')).toEqual([]);
        },
      );

      it('places one order when the same request is sent twice, and both responses match', async () => {
        const { audit, orders, placeOrder } = setUp();

        const first = await placeOrder(paracetamol);
        const second = await placeOrder(paracetamol);

        expect(second.status).toBe(first.status);
        expect(second.body).toEqual(first.body);
        expect(await orders.listByPatient('pat-001')).toHaveLength(1);
        expect(audit.list({})).toHaveLength(1);
      });

      it('treats the same order with spacing changes as the same request', async () => {
        const { orders, placeOrder } = setUp();

        await placeOrder(paracetamol);
        const res = await placeOrder({ ...paracetamol, dose: ' 1 g ' });

        expect(res.status).toBe(201);
        expect(await orders.listByPatient('pat-001')).toHaveLength(1);
      });

      it('returns 422 for the same key with a different body', async () => {
        const { orders, placeOrder } = setUp();
        await placeOrder(paracetamol);

        const res = await placeOrder({ ...paracetamol, dose: '500 mg' });

        expect(res.status).toBe(422);
        expect(await orders.listByPatient('pat-001')).toHaveLength(1);
      });

      it('returns 422 for the same key for another patient', async () => {
        const { placeOrder } = setUp();
        await placeOrder(paracetamol, 'key-1', 'pat-001');

        const res = await placeOrder(paracetamol, 'key-1', 'pat-002');

        expect(res.status).toBe(422);
      });

      it('places separate orders for different keys', async () => {
        const { orders, placeOrder } = setUp();

        await placeOrder(paracetamol, 'key-1');
        await placeOrder(paracetamol, 'key-2');

        expect(await orders.listByPatient('pat-001')).toHaveLength(2);
      });

      it('places one order when the same request is sent twice at once', async () => {
        const { orders, placeOrder } = setUp();

        const responses = await Promise.all([
          placeOrder(paracetamol),
          placeOrder(paracetamol),
        ]);

        expect(await orders.listByPatient('pat-001')).toHaveLength(1);
        // The second either waits for nothing (409) or gets the first's reply.
        expect(responses.map((res) => res.status)).toContain(201);
        for (const res of responses) {
          expect([201, 409]).toContain(res.status);
        }
      });

      it('returns 409 while a request with the same key is in progress', async () => {
        const inner = new InMemoryOrdersRepository();
        let addStarted = () => undefined as void;
        const adding = new Promise<void>((resolve) => (addStarted = resolve));
        let finishAdding = () => undefined as void;
        const finished = new Promise<void>(
          (resolve) => (finishAdding = resolve),
        );
        const slow: OrdersRepository = {
          listByPatient: (patientId) => inner.listByPatient(patientId),
          add: async (order) => {
            addStarted();
            await finished;
            await inner.add(order);
          },
        };
        const { placeOrder } = setUp({ orders: slow });

        // supertest only sends the request once it is awaited or `then`ed.
        const first = placeOrder(paracetamol).then((res) => res);
        await adding;
        const second = await placeOrder(paracetamol);
        finishAdding();

        expect(second.status).toBe(409);
        expect((await first).status).toBe(201);
        expect(await inner.listByPatient('pat-001')).toHaveLength(1);
      });

      it('lets the same key be retried after placing the order fails', async () => {
        const inner = new InMemoryOrdersRepository();
        let failNext = true;
        const flaky: OrdersRepository = {
          listByPatient: (patientId) => inner.listByPatient(patientId),
          add: async (order) => {
            if (failNext) {
              failNext = false;
              throw new Error('Store unavailable');
            }
            await inner.add(order);
          },
        };
        const { placeOrder } = setUp({ orders: flaky });

        const failed = await placeOrder(paracetamol);
        const retried = await placeOrder(paracetamol);

        expect(failed.status).toBe(500);
        expect(retried.status).toBe(201);
        expect(await inner.listByPatient('pat-001')).toHaveLength(1);
      });
    });
  });

  describe('GET', () => {
    it.each([[doctor], [nurse]])(
      "lists the patient's orders, newest first, for $role",
      async (user) => {
        const { placeOrder, listOrders, signInAs } = setUp();
        const first = await placeOrder(paracetamol, 'key-1');
        const second = await placeOrder(
          { ...paracetamol, drug: 'Ibuprofen' },
          'key-2',
        );
        signInAs(user);

        const res = await listOrders();

        expect(res.status).toBe(200);
        expect(res.body.map((o: MedicationOrder) => o.id)).toEqual([
          second.body.id,
          first.body.id,
        ]);
      },
    );

    it('returns an empty list for a patient with no orders', async () => {
      const { listOrders } = setUp();

      const res = await listOrders('pat-002');

      expect(res.body).toEqual([]);
    });

    it('returns 404 for an unknown patient', async () => {
      const { listOrders } = setUp();

      const res = await listOrders('nope');

      expect(res.status).toBe(404);
    });
  });
});

describe('validateNewOrder', () => {
  it.each([[null], ['text'], [42]])('rejects the body %j', (body) => {
    expect(validateNewOrder(body)).toEqual({
      ok: false,
      message: 'Missing drug, dose, route, frequency',
    });
  });
});
