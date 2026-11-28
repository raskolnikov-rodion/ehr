import { Router } from 'express';
import type { LoginResponse } from '@org/models';
import { bearerToken } from './require-auth';
import type { SessionStore } from './session-store';
import { findUser } from './users';

/** Mount at `/api/auth`. */
export function authRouter(sessions: SessionStore): Router {
  const router = Router();

  router.post('/login', (req, res) => {
    const user = findUser(req.body?.userId);

    if (!user) {
      res.sendStatus(401);
      return;
    }

    const body: LoginResponse = { token: sessions.create(user), user };
    res.json(body);
  });

  router.post('/logout', (req, res) => {
    const token = bearerToken(req);
    if (token) sessions.delete(token);
    res.sendStatus(204);
  });

  return router;
}
