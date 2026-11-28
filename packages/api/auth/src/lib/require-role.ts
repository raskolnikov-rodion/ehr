import type { RequestHandler } from 'express';
import type { Role } from '@org/models';
// Brings in the `req.user` that requireAuth sets.
import type {} from './require-auth';

/**
 * Rejects the request with 403 unless the signed-in user has `role`. Use
 * after `requireAuth`: a request with no user is rejected with 401.
 */
export function requireRole(role: Role): RequestHandler {
  return (req, res, next) => {
    if (!req.user) {
      res.sendStatus(401);
      return;
    }
    if (req.user.role !== role) {
      res.sendStatus(403);
      return;
    }
    next();
  };
}
