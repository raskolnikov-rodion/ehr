import { Router } from 'express';
import type { AuditEvent } from '@org/models';
import type { AuditRepository } from './audit-repository';

/**
 * Mount at `/api/audit`, behind `requireAuth`. Any signed-in user may read a
 * patient's access history. A `patientId` is required: there is no endpoint
 * for reading the whole log.
 */
export function auditRouter(audit: AuditRepository): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const { patientId } = req.query;

    if (typeof patientId !== 'string' || !patientId) {
      res.sendStatus(400);
      return;
    }

    const body: AuditEvent[] = audit.list({ patientId });
    res.json(body);
  });

  return router;
}
