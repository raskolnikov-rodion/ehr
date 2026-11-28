#!/usr/bin/env tsx
// @nx-target-name: serve
import { createApp } from './app';

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3333;

const server = createApp({ searchDelayMs: 500, auditDelayMs: 500 }).listen(
  port,
  host,
  () => {
    console.log(`[ ready ] http://${host}:${port}`);
  },
);

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
