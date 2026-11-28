import { Router } from 'express';
import type { Patient } from '@org/models';
import type { PatientsRepository } from './patients-repository';

/** Mount at `/api/patients`, behind `requireAuth`. */
export function patientsRouter(patients: PatientsRepository): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const { search } = req.query;
    const body: Patient[] = patients.list(
      typeof search === 'string' ? search : undefined,
    );
    res.json(body);
  });

  return router;
}
