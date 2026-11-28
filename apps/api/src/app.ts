import express, { type Express } from 'express';
import { authRouter, InMemorySessionStore, requireAuth } from '@org/auth';
import {
  InMemoryPatientsRepository,
  patientsRouter,
  seedPatients,
} from '@org/patients';

export function createApp(): Express {
  const app = express();
  const sessions = new InMemorySessionStore();
  const patients = new InMemoryPatientsRepository(seedPatients());

  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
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
  app.use('/api/patients', requireAuth(sessions), patientsRouter(patients));

  return app;
}
