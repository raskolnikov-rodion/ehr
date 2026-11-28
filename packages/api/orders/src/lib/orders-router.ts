import { createHash, randomUUID } from 'node:crypto';
import { type Request, Router } from 'express';
import { type AuditRepository, createAuditEvent } from '@org/audit';
import { requireRole } from '@org/auth';
import type { MedicationOrder, NewMedicationOrder, User } from '@org/models';
import type { PatientsRepository } from '@org/patients';
import type { IdempotencyStore } from './idempotency-store';
import type { OrdersRepository } from './orders-repository';

/** The params of the path the router is mounted at. */
interface PatientParams {
  id: string;
}

const ORDER_FIELDS = ['drug', 'dose', 'route', 'frequency'] as const;

type Validated =
  { ok: true; order: NewMedicationOrder } | { ok: false; message: string };

/** Every field must be a string that isn't blank. Values are trimmed. */
export function validateNewOrder(body: unknown): Validated {
  const fields =
    typeof body === 'object' && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};
  const missing = ORDER_FIELDS.filter((field) => {
    const value: unknown = fields[field as keyof typeof fields];
    return typeof value !== 'string' || !value.trim();
  });
  if (missing.length) {
    return { ok: false, message: `Missing ${missing.join(', ')}` };
  }
  // Built from the known fields only, so nothing else is stored or hashed.
  const order = Object.fromEntries(
    ORDER_FIELDS.map((field) => [
      field,
      (fields[field as keyof typeof fields] as string).trim(),
    ]),
  ) as NewMedicationOrder;
  return { ok: true, order };
}

/** Who sent it, for which patient, and what they asked for. */
function hashRequest(
  user: User,
  patientId: string,
  order: NewMedicationOrder,
): string {
  // The fields are in a fixed order, so the same request gets the same hash.
  const fields = ORDER_FIELDS.map((field) => order[field]);
  return createHash('sha256')
    .update(JSON.stringify([user.id, patientId, fields]))
    .digest('hex');
}

function signedInUser(req: Pick<Request, 'user'>): User {
  if (!req.user) {
    throw new Error('ordersRouter must be mounted behind requireAuth');
  }
  return req.user;
}

/**
 * Mount at `/api/patients/:id/orders`, behind `requireAuth`. Both roles can
 * list a patient's orders; only doctors can place them.
 *
 * Placing an order needs an `Idempotency-Key` header. A request retried with
 * the same key gets the first response again, and creates nothing.
 */
export function ordersRouter(
  patients: PatientsRepository,
  orders: OrdersRepository,
  idempotency: IdempotencyStore,
  audit: AuditRepository,
): Router {
  // mergeParams, for the `:id` in the path it is mounted at.
  const router = Router({ mergeParams: true });

  router.get<PatientParams>('/', async (req, res, next) => {
    try {
      const patient = patients.getById(req.params.id);
      if (!patient) {
        res.sendStatus(404);
        return;
      }
      const body: MedicationOrder[] = await orders.listByPatient(patient.id);
      res.json(body);
    } catch (error) {
      next(error);
    }
  });

  router
    .route('/')
    .post(requireRole('doctor'))
    .post<PatientParams>(async (req, res, next) => {
      const user = signedInUser(req);

      const key = req.get('Idempotency-Key')?.trim();
      if (!key) {
        res
          .status(400)
          .json({ message: 'An Idempotency-Key header is required' });
        return;
      }

      const patient = patients.getById(req.params.id);
      if (!patient) {
        res.sendStatus(404);
        return;
      }

      const validated = validateNewOrder(req.body);
      if (!validated.ok) {
        res.status(400).json({ message: validated.message });
        return;
      }

      // Claimed before the first await, so a request with the same key that
      // arrives while this one is in flight finds it pending.
      const requestHash = hashRequest(user, patient.id, validated.order);
      const existing = idempotency.start(key, requestHash);

      if (existing) {
        if (existing.requestHash !== requestHash) {
          res.status(422).json({
            message: 'This Idempotency-Key was used for a different request',
          });
        } else if (existing.status === 'pending') {
          res.status(409).json({
            message: 'A request with this Idempotency-Key is still in progress',
          });
        } else {
          res.status(existing.response.status).json(existing.response.body);
        }
        return;
      }

      try {
        const order: MedicationOrder = {
          id: `ord-${randomUUID()}`,
          patientId: patient.id,
          ...validated.order,
          orderedBy: user.name,
          createdAt: new Date().toISOString(),
        };
        // Audit first: if the event can't be recorded, no order is placed.
        // Otherwise the key would be released with the order saved, and a
        // retry would place it again. A database would do both in one
        // transaction.
        audit.append(
          createAuditEvent(user, {
            action: 'create-order',
            resourceType: 'MedicationOrder',
            resourceId: order.id,
            patientId: patient.id,
          }),
        );
        await orders.add(order);
        idempotency.complete(key, { status: 201, body: order });
        res.status(201).json(order);
      } catch (error) {
        // Let the client retry with the same key.
        idempotency.release(key);
        next(error);
      }
    });

  return router;
}
