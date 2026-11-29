import { InMemoryAuditRepository } from '@org/audit';
import type { Express } from 'express';
import request from 'supertest';
import { createApp } from './app';

async function signInAs(app: Express, userId: string): Promise<string> {
  const res = await request(app).post('/api/auth/login').send({ userId });
  return `Bearer ${res.body.token}`;
}

describe('api', () => {
  const app = createApp();

  async function signIn(): Promise<string> {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ userId: 'dr-nathan' });
    return `Bearer ${res.body.token}`;
  }

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
  });

  it('allows the Authorization header in CORS preflight', async () => {
    const res = await request(app).options('/api/auth/login');

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-headers']).toContain(
      'Authorization',
    );
  });

  it('allows the Idempotency-Key header in CORS preflight', async () => {
    const res = await request(app).options('/api/patients/pat-001/orders');

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-headers']).toContain(
      'Idempotency-Key',
    );
  });

  it('mounts the auth routes', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ userId: 'nurse-ariel' });

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe('nurse-ariel');
  });

  describe('GET /api/patients', () => {
    it('returns 401 when signed out', async () => {
      const res = await request(app).get('/api/patients');

      expect(res.status).toBe(401);
    });

    it('returns the seeded patients when signed in', async () => {
      const res = await request(app)
        .get('/api/patients')
        .set('Authorization', await signIn());

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(20);
      expect(res.body[0]).toMatchObject({
        id: expect.any(String),
        nhsNumber: expect.stringMatching(/^999\d{7}$/),
      });
    });

    it('filters by the search query', async () => {
      const res = await request(app)
        .get('/api/patients')
        .query({ search: 'ashworth' })
        .set('Authorization', await signIn());

      expect(res.status).toBe(200);
      expect(res.body.map((p: { givenName: string }) => p.givenName)).toEqual([
        'Margaret',
        'Oliver',
      ]);
    });

    it('ignores a repeated search parameter', async () => {
      const res = await request(app)
        .get('/api/patients?search=a&search=b')
        .set('Authorization', await signIn());

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(20);
    });

    it('delays searches, but not the full list, when searchDelayMs is set', async () => {
      const delayed = createApp({ searchDelayMs: 200 });
      const login = await request(delayed)
        .post('/api/auth/login')
        .send({ userId: 'dr-nathan' });
      const auth = `Bearer ${login.body.token}`;

      const timed = async (url: string) => {
        const start = performance.now();
        const res = await request(delayed).get(url).set('Authorization', auth);
        expect(res.status).toBe(200);
        return performance.now() - start;
      };

      expect(await timed('/api/patients?search=ash')).toBeGreaterThanOrEqual(
        190,
      );
      expect(await timed('/api/patients')).toBeLessThan(190);
    });
  });

  describe('GET /api/patients/:id', () => {
    it('returns 401 when signed out', async () => {
      const res = await request(app).get('/api/patients/pat-002');

      expect(res.status).toBe(401);
    });

    it('returns the patient with their observations, newest first', async () => {
      const res = await request(app)
        .get('/api/patients/pat-002')
        .set('Authorization', await signIn());

      expect(res.status).toBe(200);
      expect(res.body.patient).toMatchObject({
        id: 'pat-002',
        givenName: 'Daniel',
        familyName: 'Okonkwo',
      });

      const { observations } = res.body;
      expect(observations.length).toBeGreaterThanOrEqual(3);
      expect(observations[0]).toMatchObject({
        patientId: 'pat-002',
        code: expect.any(String),
        value: expect.any(Number),
      });
      const times = observations.map(
        (o: { effectiveAt: string }) => o.effectiveAt,
      );
      expect(times).toEqual([...times].sort().reverse());
    });

    it('returns 404 for an unknown id', async () => {
      const res = await request(app)
        .get('/api/patients/nope')
        .set('Authorization', await signIn());

      expect(res.status).toBe(404);
    });
  });

  describe('audit log', () => {
    let audit: InMemoryAuditRepository;
    let audited: Express;

    beforeEach(() => {
      audit = new InMemoryAuditRepository();
      audited = createApp({ audit });
    });

    it('records exactly one view-patient event for viewing a patient', async () => {
      const res = await request(audited)
        .get('/api/patients/pat-002')
        .set('Authorization', await signInAs(audited, 'nurse-ariel'));

      expect(res.status).toBe(200);
      expect(audit.list({})).toEqual([
        {
          id: expect.any(String),
          at: expect.any(String),
          userId: 'nurse-ariel',
          userName: 'Nurse Ariel Porter',
          role: 'nurse',
          action: 'view-patient',
          resourceType: 'Patient',
          resourceId: 'pat-002',
          patientId: 'pat-002',
        },
      ]);
    });

    it('records nothing for an unknown patient', async () => {
      const res = await request(audited)
        .get('/api/patients/nope')
        .set('Authorization', await signInAs(audited, 'dr-nathan'));

      expect(res.status).toBe(404);
      expect(audit.list({})).toEqual([]);
    });

    it('records nothing when signed out', async () => {
      await request(audited).get('/api/patients/pat-002');
      await request(audited).get('/api/patients');

      expect(audit.list({})).toEqual([]);
    });

    it('records a view-list event for the patient list', async () => {
      const res = await request(audited)
        .get('/api/patients')
        .query({ search: 'ashworth' })
        .set('Authorization', await signInAs(audited, 'dr-nathan'));

      expect(res.status).toBe(200);
      expect(audit.list({})).toEqual([
        expect.objectContaining({
          userId: 'dr-nathan',
          action: 'view-list',
          resourceType: 'Patient',
        }),
      ]);
      expect(audit.list({})[0]).not.toHaveProperty('patientId');
    });

    describe('GET /api/audit', () => {
      it('returns 401 when signed out', async () => {
        const res = await request(audited).get('/api/audit?patientId=pat-002');

        expect(res.status).toBe(401);
      });

      it("lets both roles read a patient's access history, newest first", async () => {
        const doctor = await signInAs(audited, 'dr-nathan');
        const nurse = await signInAs(audited, 'nurse-ariel');
        await request(audited)
          .get('/api/patients/pat-002')
          .set('Authorization', doctor);
        await request(audited)
          .get('/api/patients/pat-002')
          .set('Authorization', nurse);
        await request(audited)
          .get('/api/patients/pat-003')
          .set('Authorization', nurse);

        for (const auth of [doctor, nurse]) {
          const res = await request(audited)
            .get('/api/audit?patientId=pat-002')
            .set('Authorization', auth);

          expect(res.status).toBe(200);
          expect(
            res.body.map((e: { userId: string; action: string }) => [
              e.userId,
              e.action,
            ]),
          ).toEqual([
            ['nurse-ariel', 'view-patient'],
            ['dr-nathan', 'view-patient'],
          ]);
        }
      });

      it('is delayed when auditDelayMs is set', async () => {
        const delayed = createApp({ auditDelayMs: 200 });
        const auth = await signInAs(delayed, 'dr-nathan');

        const start = performance.now();
        const res = await request(delayed)
          .get('/api/audit?patientId=pat-002')
          .set('Authorization', auth);

        expect(res.status).toBe(200);
        expect(performance.now() - start).toBeGreaterThanOrEqual(190);
      });

      it('is not delayed by default', async () => {
        const auth = await signInAs(audited, 'dr-nathan');

        const start = performance.now();
        await request(audited)
          .get('/api/audit?patientId=pat-002')
          .set('Authorization', auth);

        expect(performance.now() - start).toBeLessThan(190);
      });

      it('returns 400 without a patientId', async () => {
        const res = await request(audited)
          .get('/api/audit')
          .set('Authorization', await signInAs(audited, 'dr-nathan'));

        expect(res.status).toBe(400);
      });
    });
  });
  describe('POST /api/labs/:labId/import', () => {
    const file = [
      'nhs_number,sample_id,test_code,result,units,collected_at',
      '9990000026,A-1,K,4.2,mmol/L,2026-11-28T07:15:00Z',
    ].join('\n');

    it('returns 401 when signed out', async () => {
      const res = await request(app)
        .post('/api/labs/lab-a/import')
        .set('Content-Type', 'text/plain')
        .send(file);

      expect(res.status).toBe(401);
    });

    it('returns 404 for an unknown lab', async () => {
      const res = await request(app)
        .post('/api/labs/lab-c/import')
        .set('Authorization', await signIn())
        .set('Content-Type', 'text/plain')
        .send(file);

      expect(res.status).toBe(404);
    });

    it("adds the results to the patient's page", async () => {
      const labs = createApp();
      const auth = await signInAs(labs, 'nurse-ariel');

      const imported = await request(labs)
        .post('/api/labs/lab-a/import')
        .set('Authorization', auth)
        .set('Content-Type', 'text/plain')
        .send(file);
      const detail = await request(labs)
        .get('/api/patients/pat-002')
        .set('Authorization', auth);

      expect(imported.status).toBe(201);
      expect(imported.body).toMatchObject({ accepted: 1, duplicates: 0 });
      expect(detail.body.observations[0]).toMatchObject({
        code: '2823-3',
        display: 'Potassium',
        value: 4.2,
        unit: 'mmol/L',
        source: 'lab-import',
      });
    });

    it('returns 415 for a JSON content type, which it would parse', async () => {
      const res = await request(app)
        .post('/api/labs/lab-b/import')
        .set('Authorization', await signIn())
        .set('Content-Type', 'application/json')
        .send('[]');

      expect(res.status).toBe(415);
    });
  });

  describe('medication orders', () => {
    const paracetamol = {
      drug: 'Paracetamol',
      dose: '1 g',
      route: 'Oral',
      frequency: 'Four times daily',
    };

    it('returns 401 when signed out', async () => {
      const res = await request(app).get('/api/patients/pat-002/orders');

      expect(res.status).toBe(401);
    });

    it("lists the patient's seeded orders, newest first", async () => {
      const res = await request(app)
        .get('/api/patients/pat-002/orders')
        .set('Authorization', await signInAs(app, 'nurse-ariel'));

      expect(res.status).toBe(200);
      expect(res.body.map((o: { drug: string }) => o.drug)).toEqual([
        'Atorvastatin',
        'Bisoprolol',
      ]);
    });

    it('lets a doctor place an order once per Idempotency-Key, and audits it', async () => {
      const audit = new InMemoryAuditRepository();
      const orders = createApp({ audit });
      const auth = await signInAs(orders, 'dr-nathan');
      const place = () =>
        request(orders)
          .post('/api/patients/pat-005/orders')
          .set('Authorization', auth)
          .set('Idempotency-Key', 'key-1')
          .send(paracetamol);

      const first = await place();
      const retry = await place();
      const list = await request(orders)
        .get('/api/patients/pat-005/orders')
        .set('Authorization', auth);

      expect(first.status).toBe(201);
      expect(retry.body).toEqual(first.body);
      expect(list.body).toEqual([first.body]);
      expect(audit.list({ patientId: 'pat-005' })).toEqual([
        expect.objectContaining({
          action: 'create-order',
          resourceId: first.body.id,
        }),
      ]);
    });

    it('refuses a nurse with 403', async () => {
      const res = await request(app)
        .post('/api/patients/pat-005/orders')
        .set('Authorization', await signInAs(app, 'nurse-ariel'))
        .set('Idempotency-Key', 'key-1')
        .send(paracetamol);

      expect(res.status).toBe(403);
    });
  });
});
