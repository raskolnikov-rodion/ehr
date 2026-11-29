import express from 'express';
import request from 'supertest';
import type { User } from '@org/models';
import { requireRole } from './require-role';
import { USERS } from './users';

function createTestApp(user: User | undefined) {
  return express()
    .use((req, _res, next) => {
      req.user = user;
      next();
    })
    .get('/doctors-only', requireRole('doctor'), (_req, res) => {
      res.sendStatus(204);
    });
}

const [doctor, nurse] = USERS;

describe('requireRole', () => {
  it('lets a user with the role through', async () => {
    const res = await request(createTestApp(doctor)).get('/doctors-only');

    expect(res.status).toBe(204);
  });

  it('rejects a user with another role with 403', async () => {
    const res = await request(createTestApp(nurse)).get('/doctors-only');

    expect(res.status).toBe(403);
  });

  it('rejects a request with no user with 401', async () => {
    const res = await request(createTestApp(undefined)).get('/doctors-only');

    expect(res.status).toBe(401);
  });
});
