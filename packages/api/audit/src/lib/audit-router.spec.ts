import express from 'express';
import request from 'supertest';
import { createAuditEvent } from './audit-event';
import { InMemoryAuditRepository } from './audit-repository';
import { auditRouter } from './audit-router';

describe('auditRouter', () => {
  const audit = new InMemoryAuditRepository();
  const app = express().use('/api/audit', auditRouter(audit));
  const nurse = {
    id: 'nurse-ariel',
    name: 'Nurse Ariel Porter',
    role: 'nurse',
  } as const;
  const viewed = createAuditEvent(nurse, {
    action: 'view-patient',
    resourceType: 'Patient',
    resourceId: 'pat-001',
    patientId: 'pat-001',
  });
  audit.append(viewed);
  audit.append(
    createAuditEvent(nurse, {
      action: 'view-patient',
      resourceType: 'Patient',
      resourceId: 'pat-002',
      patientId: 'pat-002',
    }),
  );

  it("returns one patient's access history", async () => {
    const res = await request(app).get('/api/audit?patientId=pat-001');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([viewed]);
  });

  it('returns an empty history for a patient nobody has viewed', async () => {
    const res = await request(app).get('/api/audit?patientId=pat-020');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['missing', '/api/audit'],
    ['empty', '/api/audit?patientId='],
    ['repeated', '/api/audit?patientId=pat-001&patientId=pat-002'],
  ])('returns 400 when patientId is %s', async (_, url) => {
    const res = await request(app).get(url);

    expect(res.status).toBe(400);
  });
});
