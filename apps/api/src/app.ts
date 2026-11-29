import express, { type Express } from 'express';
import {
  type AuditRepository,
  auditRouter,
  InMemoryAuditRepository,
} from '@org/audit';
import { authRouter, InMemorySessionStore, requireAuth } from '@org/auth';
import { InMemoryLabImportsRepository, labsRouter } from '@org/lab-import';
import {
  InMemoryIdempotencyStore,
  InMemoryOrdersRepository,
  ordersRouter,
  seedOrders,
} from '@org/orders';
import {
  InMemoryObservationsRepository,
  InMemoryPatientsRepository,
  patientsRouter,
  seedObservations,
  seedPatients,
} from '@org/patients';

export interface AppOptions {
  /**
   * Demo only: delays patient search responses, so the web app's loading
   * state is visible. The unfiltered list is not delayed.
   */
  searchDelayMs?: number;
  /**
   * Demo only: delays access history responses, so the web app's loading
   * state is visible.
   */
  auditDelayMs?: number;
  /** Lets tests inspect the audit log. A new, empty log by default. */
  audit?: AuditRepository;
}

export function createApp({
  searchDelayMs = 0,
  auditDelayMs = 0,
  audit = new InMemoryAuditRepository(),
}: AppOptions = {}): Express {
  const app = express();
  const sessions = new InMemorySessionStore();
  const seededPatients = seedPatients();
  const patients = new InMemoryPatientsRepository(seededPatients);
  const observations = new InMemoryObservationsRepository(
    seedObservations(seededPatients),
  );
  const labImports = new InMemoryLabImportsRepository();
  const orders = new InMemoryOrdersRepository(seedOrders());
  const idempotency = new InMemoryIdempotencyStore();

  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, Idempotency-Key',
    );
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter(sessions));
  app.use(
    '/api/patients/:id/orders',
    requireAuth(sessions),
    ordersRouter(patients, orders, idempotency, audit),
  );
  app.use(
    '/api/patients',
    requireAuth(sessions),
    (req, _res, next) => {
      if (searchDelayMs > 0 && req.query['search']) {
        setTimeout(next, searchDelayMs);
      } else {
        next();
      }
    },
    patientsRouter(patients, observations, audit),
  );
  app.use(
    '/api/audit',
    requireAuth(sessions),
    (_req, _res, next) => {
      if (auditDelayMs > 0) {
        setTimeout(next, auditDelayMs);
      } else {
        next();
      }
    },
    auditRouter(audit),
  );
  app.use(
    '/api/labs',
    requireAuth(sessions),
    labsRouter(patients, observations, labImports, audit),
  );

  return app;
}
