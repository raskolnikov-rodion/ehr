import request from 'supertest';
import { createApp } from './app';

describe('api', () => {
  const app = createApp();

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
});
