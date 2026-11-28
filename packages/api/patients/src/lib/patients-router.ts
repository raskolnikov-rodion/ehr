import { type Request, Router } from 'express';
import {
  type AuditDetails,
  type AuditRepository,
  createAuditEvent,
} from '@org/audit';
// Brings in the `req.user` that requireAuth sets.
import type {} from '@org/auth';
import type { Patient, PatientDetail } from '@org/models';
import type { ObservationsRepository } from './observations-repository';
import type { PatientsRepository } from './patients-repository';

/** Mount at `/api/patients`, behind `requireAuth`. Every read is audited. */
export function patientsRouter(
  patients: PatientsRepository,
  observations: ObservationsRepository,
  audit: AuditRepository,
): Router {
  const router = Router();

  /**
   * Call once the response body is ready, just before sending it. If the
   * event can't be recorded, this throws and the data is not sent.
   */
  function recordAccess(req: Request, details: AuditDetails): void {
    if (!req.user) {
      throw new Error('patientsRouter must be mounted behind requireAuth');
    }
    audit.append(createAuditEvent(req.user, details));
  }

  router.get('/', (req, res) => {
    const { search } = req.query;
    const body: Patient[] = patients.list(
      typeof search === 'string' ? search : undefined,
    );
    recordAccess(req, { action: 'view-list', resourceType: 'Patient' });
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
    recordAccess(req, {
      action: 'view-patient',
      resourceType: 'Patient',
      resourceId: patient.id,
      patientId: patient.id,
    });
    res.json(body);
  });

  return router;
}
