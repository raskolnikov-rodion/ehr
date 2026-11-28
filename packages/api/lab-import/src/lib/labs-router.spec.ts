import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import request from 'supertest';
import { InMemoryAuditRepository } from '@org/audit';
// Brings in the `req.user` that requireAuth sets.
import type {} from '@org/auth';
import type { User } from '@org/models';
import {
  InMemoryObservationsRepository,
  InMemoryPatientsRepository,
  seedPatients,
} from '@org/patients';
import { InMemoryLabImportsRepository } from './lab-imports-repository';
import { labsRouter } from './labs-router';

const doctor: User = {
  id: 'dr-nathan',
  name: 'Dr Nathan Harrison',
  role: 'doctor',
};

const HEADER = 'nhs_number,sample_id,test_code,result,units,collected_at';
// Margaret Ashworth is pat-001; Daniel Okonkwo is pat-002.
const margaretGlucose = '9990000018,A-1,GLU,99,mg/dL,2026-11-27T07:15:00Z';
const margaretPotassium = '9990000018,A-1,K,4.2,mmol/L,2026-11-27T07:15:00Z';
const danielGlucose = '9990000026,A-2,GLU,81,mg/dL,2026-11-27T08:05:00Z';

function fixture(name: string): string {
  return readFileSync(
    join(__dirname, '../../../../../fixtures/labs', name),
    'utf8',
  );
}

function setUp() {
  const observations = new InMemoryObservationsRepository();
  const imports = new InMemoryLabImportsRepository();
  const audit = new InMemoryAuditRepository();
  const app = express()
    // Stands in for requireAuth.
    .use((req, _res, next) => {
      req.user = doctor;
      next();
    })
    .use(
      '/api/labs',
      labsRouter(
        new InMemoryPatientsRepository(seedPatients()),
        observations,
        imports,
        audit,
      ),
    );

  const importFile = (labId: string, body: string) =>
    request(app)
      .post(`/api/labs/${labId}/import`)
      .set('Content-Type', 'text/plain')
      .send(body);

  return { app, observations, imports, audit, importFile };
}

describe('labsRouter', () => {
  it('adds accepted results to the right patients, from the lab-import source', async () => {
    const { observations, importFile } = setUp();

    const res = await importFile(
      'lab-a',
      [HEADER, margaretGlucose, danielGlucose, 'bad,row'].join('\n'),
    );

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      importId: expect.any(String),
      accepted: 2,
      duplicates: 0,
      rejected: [{ row: 3, reason: 'Expected 6 columns, found 2' }],
    });
    expect(observations.listByPatient('pat-001')).toEqual([
      {
        id: expect.stringMatching(/^obs-/),
        patientId: 'pat-001',
        code: '15074-8',
        display: 'Glucose',
        value: 5.5,
        unit: 'mmol/L',
        effectiveAt: '2026-11-27T07:15:00.000Z',
        source: 'lab-import',
      },
    ]);
    expect(observations.listByPatient('pat-002')).toMatchObject([
      { value: 4.5, source: 'lab-import' },
    ]);
  });

  it('keeps the raw file with the import record', async () => {
    const { imports, importFile } = setUp();
    const file = [HEADER, margaretGlucose].join('\n');

    const res = await importFile('lab-a', file);

    expect(imports.getById(res.body.importId)).toEqual({
      id: res.body.importId,
      labId: 'lab-a',
      importedAt: expect.any(String),
      importedBy: 'dr-nathan',
      raw: file,
      result: res.body,
    });
  });

  describe('audit', () => {
    it('records an import-labs event for each patient whose record changed', async () => {
      const { audit, importFile } = setUp();

      const res = await importFile(
        'lab-a',
        [HEADER, margaretGlucose, margaretPotassium, danielGlucose].join('\n'),
      );

      const importedBy = {
        userId: 'dr-nathan',
        action: 'import-labs',
        resourceType: 'LabImport',
        resourceId: res.body.importId,
      };
      expect(audit.list({})).toHaveLength(2);
      expect(audit.list({ patientId: 'pat-001' })).toEqual([
        expect.objectContaining({ ...importedBy, patientId: 'pat-001' }),
      ]);
      expect(audit.list({ patientId: 'pat-002' })).toEqual([
        expect.objectContaining({ ...importedBy, patientId: 'pat-002' }),
      ]);
    });

    it("doesn't record an event for a patient whose results were all duplicates", async () => {
      const { audit, importFile } = setUp();
      await importFile('lab-a', [HEADER, margaretGlucose].join('\n'));

      await importFile(
        'lab-a',
        [HEADER, margaretGlucose, danielGlucose].join('\n'),
      );

      expect(audit.list({ patientId: 'pat-001' })).toHaveLength(1);
      expect(audit.list({ patientId: 'pat-002' })).toHaveLength(1);
    });

    it('records one event with no patient when no record changed', async () => {
      const { audit, importFile } = setUp();

      const res = await importFile(
        'lab-a',
        [HEADER, margaretGlucose.replace('99', 'high')].join('\n'),
      );

      const [event, ...others] = audit.list({});
      expect(others).toEqual([]);
      expect(event).toMatchObject({
        action: 'import-labs',
        resourceId: res.body.importId,
      });
      expect(event).not.toHaveProperty('patientId');
    });
  });

  describe('duplicates', () => {
    it.each([
      ['lab-a', 'lab-a.csv'],
      ['lab-b', 'lab-b.json'],
    ])(
      'counts everything as a duplicate when the %s example is imported twice',
      async (labId, name) => {
        const { observations, importFile } = setUp();
        const file = fixture(name);

        const first = await importFile(labId, file);
        const countAfterFirst = observations.listByPatient('pat-001').length;
        const second = await importFile(labId, file);

        expect(second.status).toBe(201);
        expect(second.body).toEqual({
          importId: expect.any(String),
          accepted: 0,
          duplicates: first.body.accepted + first.body.duplicates,
          rejected: first.body.rejected,
        });
        expect(second.body.importId).not.toBe(first.body.importId);
        expect(observations.listByPatient('pat-001')).toHaveLength(
          countAfterFirst,
        );
      },
    );

    it('counts a result repeated in the same file as a duplicate', async () => {
      const { observations, importFile } = setUp();

      const res = await importFile(
        'lab-a',
        [HEADER, margaretGlucose, margaretGlucose].join('\n'),
      );

      expect(res.body).toMatchObject({ accepted: 1, duplicates: 1 });
      expect(observations.listByPatient('pat-001')).toHaveLength(1);
    });

    it('accepts other tests on the same sample', async () => {
      const { importFile } = setUp();
      await importFile('lab-a', [HEADER, margaretGlucose].join('\n'));

      const res = await importFile(
        'lab-a',
        [HEADER, margaretGlucose, margaretPotassium].join('\n'),
      );

      expect(res.body).toMatchObject({ accepted: 1, duplicates: 1 });
    });

    it("doesn't confuse one lab's sample IDs with another's", async () => {
      const { importFile } = setUp();
      await importFile('lab-a', [HEADER, margaretGlucose].join('\n'));

      const res = await importFile(
        'lab-b',
        JSON.stringify([
          {
            patient: { nhsNumber: '9990000018' },
            sampleId: 'A-1',
            test: { loinc: '15074-8' },
            value: 5.5,
            unit: 'mmol/L',
            collectedAt: '2026-11-27T07:15:00Z',
          },
        ]),
      );

      expect(res.body).toMatchObject({ accepted: 1, duplicates: 0 });
    });

    it('accepts a result that was rejected before, once it is fixed', async () => {
      const { importFile } = setUp();
      await importFile(
        'lab-a',
        [HEADER, margaretGlucose.replace('99', 'high')].join('\n'),
      );

      const res = await importFile(
        'lab-a',
        [HEADER, margaretGlucose].join('\n'),
      );

      expect(res.body).toMatchObject({ accepted: 1, duplicates: 0 });
    });
  });

  it.each([
    ['lab-a', 'lab-a.csv', { accepted: 8, duplicates: 1, rejected: 6 }],
    ['lab-b', 'lab-b.json', { accepted: 7, duplicates: 1, rejected: 6 }],
  ])('imports the %s example file', async (labId, name, counts) => {
    const { importFile } = setUp();

    const res = await importFile(labId, fixture(name));

    expect(res.status).toBe(201);
    expect({ ...res.body, rejected: res.body.rejected.length }).toEqual({
      importId: expect.any(String),
      ...counts,
    });
  });

  it('accepts a CSV content type', async () => {
    const { app } = setUp();

    const res = await request(app)
      .post('/api/labs/lab-a/import')
      .set('Content-Type', 'text/csv')
      .send([HEADER, margaretGlucose].join('\n'));

    expect(res.status).toBe(201);
  });

  it('returns 404 for an unknown lab, and imports nothing', async () => {
    const { audit, importFile } = setUp();

    const res = await importFile('lab-c', [HEADER, margaretGlucose].join('\n'));

    expect(res.status).toBe(404);
    expect(audit.list({})).toEqual([]);
  });

  it('returns 400 with a reason when the file is unreadable, and imports nothing', async () => {
    const { audit, importFile } = setUp();

    const res = await importFile('lab-b', '{ not json');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: 'The file is not valid JSON' });
    expect(audit.list({})).toEqual([]);
  });

  it('returns 415 unless the file is sent as text', async () => {
    const { app } = setUp();

    const res = await request(app)
      .post('/api/labs/lab-b/import')
      .set('Content-Type', 'application/octet-stream')
      .send(Buffer.from('[]'));

    expect(res.status).toBe(415);
  });
});
