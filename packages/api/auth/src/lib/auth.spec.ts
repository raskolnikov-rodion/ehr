import express from 'express';
import request from 'supertest';
import { authRouter } from './auth-router';
import { requireAuth } from './require-auth';
import { InMemorySessionStore } from './session-store';

function createTestApp() {
  const sessions = new InMemorySessionStore();
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRouter(sessions));
  app.get('/protected', requireAuth(sessions), (req, res) => {
    res.json(req.user);
  });
  return app;
}

async function login(app: express.Express, userId: string) {
  return request(app).post('/api/auth/login').send({ userId });
}

describe('auth', () => {
  let app: express.Express;

  beforeEach(() => {
    app = createTestApp();
  });

  it('logs in a known user and requireAuth accepts the token', async () => {
    const res = await login(app, 'dr-nathan');

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: 'dr-nathan',
      name: 'Dr Nathan Harrison',
      role: 'doctor',
    });

    const protectedRes = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${res.body.token}`);

    expect(protectedRes.status).toBe(200);
    expect(protectedRes.body).toEqual(res.body.user);
  });

  it('logs in the nurse', async () => {
    const res = await login(app, 'nurse-ariel');

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('nurse');
  });

  it.each([['unknown-user'], [''], [undefined]])(
    'rejects login for unknown user %j with 401',
    async (userId) => {
      const res = await request(app)
        .post('/api/auth/login')
        .send(userId === undefined ? {} : { userId });

      expect(res.status).toBe(401);
    },
  );

  it('requireAuth rejects a missing token with 401', async () => {
    const res = await request(app).get('/protected');

    expect(res.status).toBe(401);
  });

  it('requireAuth rejects an unknown token with 401', async () => {
    const res = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer not-a-real-token');

    expect(res.status).toBe(401);
  });

  it('requireAuth rejects a non-Bearer scheme with 401', async () => {
    const { body } = await login(app, 'dr-nathan');
    const res = await request(app)
      .get('/protected')
      .set('Authorization', `Basic ${body.token}`);

    expect(res.status).toBe(401);
  });

  it('rejects the old token after logout', async () => {
    const { body } = await login(app, 'dr-nathan');
    const auth = `Bearer ${body.token}`;

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', auth);
    expect(logoutRes.status).toBe(204);

    const res = await request(app).get('/protected').set('Authorization', auth);
    expect(res.status).toBe(401);
  });

  it('logout only ends the session for its own token', async () => {
    const doctor = await login(app, 'dr-nathan');
    const nurse = await login(app, 'nurse-ariel');

    await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${doctor.body.token}`);

    const res = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${nurse.body.token}`);
    expect(res.status).toBe(200);
  });
});
