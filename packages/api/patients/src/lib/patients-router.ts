import { Router } from 'express';
import type { Patient, PatientDetail } from '@org/models';
import type { ObservationsRepository } from './observations-repository';
import type { PatientsRepository } from './patients-repository';

/** Mount at `/api/patients`, behind `requireAuth`. */
export function patientsRouter(
  patients: PatientsRepository,
  observations: ObservationsRepository,
): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const { search } = req.query;
    const body: Patient[] = patients.list(
      typeof search === 'string' ? search : undefined,
    );
    res.json(body);
  });

  router.get('/:id', (req, res) => {
    const patient = patients.getById(req.params.id);

    if (!patient) {
      res.sendStatus(404);
      return;
    }

    const body: PatientDetail = {
      patient,
      observations: observations.listByPatient(patient.id),
    };
    res.json(body);
  });

  return router;
}
