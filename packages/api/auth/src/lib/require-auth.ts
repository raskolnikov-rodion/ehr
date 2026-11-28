import type { Request, RequestHandler } from 'express';
import type { User } from '@org/models';
import type { SessionStore } from './session-store';

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by `requireAuth` for authenticated requests. */
    user?: User;
  }
}

export function bearerToken(req: Request): string | undefined {
  const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
  return scheme === 'Bearer' && token ? token : undefined;
}

/** Rejects the request with 401 unless it carries a valid session token. */
export function requireAuth(sessions: SessionStore): RequestHandler {
  return (req, res, next) => {
    const token = bearerToken(req);
    const user = token ? sessions.get(token) : undefined;

    if (!user) {
      res.sendStatus(401);
      return;
    }

    req.user = user;
    next();
  };
}
