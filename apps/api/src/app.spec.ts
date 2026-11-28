import request from 'supertest';
import { createApp } from './app';

describe('api', () => {
  const app = createApp();

  async function signIn(): Promise<string> {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ userId: 'dr-gus' });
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

  it('mounts the auth routes', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ userId: 'nurse-annie' });

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe('nurse-annie');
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
        .send({ userId: 'dr-gus' });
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
});
