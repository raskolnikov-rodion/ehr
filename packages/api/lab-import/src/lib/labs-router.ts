import { randomUUID } from 'node:crypto';
import express, { Router } from 'express';
import { type AuditRepository, createAuditEvent } from '@org/audit';
// Brings in the `req.user` that requireAuth sets.
import type {} from '@org/auth';
import {
  LAB_IDS,
  type LabId,
  type LabImportResult,
  type Observation,
} from '@org/models';
import type { ObservationsRepository, PatientsRepository } from '@org/patients';
import { labAAdapter } from './lab-a';
import { labBAdapter } from './lab-b';
import { type LabImportsRepository, resultKey } from './lab-imports-repository';
import { InvalidLabFileError, type LabAdapter } from './lab-result';

const ADAPTERS: Readonly<Record<LabId, LabAdapter>> = {
  'lab-a': labAAdapter,
  'lab-b': labBAdapter,
};

function isLabId(value: string): value is LabId {
  return (LAB_IDS as readonly string[]).includes(value);
}

/**
 * Mount at `/api/labs`, behind `requireAuth`. `POST /:labId/import` takes the
 * lab's file as the text body (any `text/*` content type) and adds its
 * results to patients' records, skipping results already imported.
 */
export function labsRouter(
  patients: PatientsRepository,
  observations: ObservationsRepository,
  imports: LabImportsRepository,
  audit: AuditRepository,
): Router {
  const router = Router();

  router.post(
    '/:labId/import',
    express.text({ type: 'text/*', limit: '1mb' }),
    (req, res) => {
      const { labId } = req.params;
      if (!isLabId(labId)) {
        res.sendStatus(404);
        return;
      }
      const { user } = req;
      if (!user) {
        throw new Error('labsRouter must be mounted behind requireAuth');
      }
      // A JSON content type is parsed before it gets here, so ask for text.
      if (typeof req.body !== 'string') {
        res.status(415).json({ message: 'Send the file as text/plain' });
        return;
      }

      const patientIds = new Map(
        patients.list().map((patient) => [patient.nhsNumber, patient.id]),
      );

      let adapted;
      try {
        adapted = ADAPTERS[labId](req.body, new Set(patientIds.keys()));
      } catch (error) {
        if (error instanceof InvalidLabFileError) {
          res.status(400).json({ message: error.message });
          return;
        }
        throw error;
      }

      // Everything from here on is synchronous, so a second import of the
      // same file can't check for duplicates before this one has saved.
      const importId = randomUUID();
      const acceptedKeys = new Set<string>();
      const added: Observation[] = [];
      let duplicates = 0;

      for (const { nhsNumber, sampleId, ...result } of adapted.accepted) {
        const key = resultKey(labId, sampleId, result.code);
        // The same result may also appear twice in one file.
        if (imports.hasResult(key) || acceptedKeys.has(key)) {
          duplicates++;
          continue;
        }
        acceptedKeys.add(key);
        added.push({
          id: `obs-${randomUUID()}`,
          // The adapter only accepts known NHS numbers.
          patientId: patientIds.get(nhsNumber) as string,
          ...result,
          source: 'lab-import',
        });
      }

      const body: LabImportResult = {
        importId,
        accepted: added.length,
        duplicates,
        rejected: adapted.rejected,
      };

      // One event per patient whose record changed, so the import shows in
      // their access history. An import that changed no record is still
      // recorded once, with no patient.
      const changedPatients = [...new Set(added.map((o) => o.patientId))];
      const events = (
        changedPatients.length ? changedPatients : [undefined]
      ).map((patientId) =>
        createAuditEvent(user, {
          action: 'import-labs',
          resourceType: 'LabImport',
          resourceId: importId,
          ...(patientId && { patientId }),
        }),
      );

      // Audit first: if the events can't be recorded, nothing is imported.
      for (const event of events) audit.append(event);
      observations.addMany(added);
      imports.add(
        {
          id: importId,
          labId,
          importedAt: new Date().toISOString(),
          importedBy: user.id,
          raw: req.body,
          result: body,
        },
        [...acceptedKeys],
      );

      res.status(201).json(body);
    },
  );

  return router;
}
