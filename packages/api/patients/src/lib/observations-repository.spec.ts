import type { Observation } from '@org/models';
import { InMemoryObservationsRepository } from './observations-repository';
import { seedObservations } from './seed-observations';
import { seedPatients } from './seed-patients';

function observation(
  id: string,
  patientId: string,
  effectiveAt: string,
): Observation {
  return {
    id,
    patientId,
    code: '8867-4',
    display: 'Heart rate',
    value: 72,
    unit: 'beats/min',
    effectiveAt,
    source: 'seed',
  };
}

describe('InMemoryObservationsRepository', () => {
  it("lists only that patient's observations, newest first", () => {
    const repo = new InMemoryObservationsRepository([
      observation('a', 'pat-1', '2026-11-27T08:00:00.000Z'),
      observation('b', 'pat-2', '2026-11-27T09:00:00.000Z'),
      observation('c', 'pat-1', '2026-11-27T10:00:00.000Z'),
      observation('d', 'pat-1', '2026-11-26T08:00:00.000Z'),
    ]);

    expect(repo.listByPatient('pat-1').map((o) => o.id)).toEqual([
      'c',
      'a',
      'd',
    ]);
    expect(repo.listByPatient('nobody')).toEqual([]);
  });

  it('sorts by instant, not by text, when times have offsets', () => {
    const repo = new InMemoryObservationsRepository([
      // 08:00Z, although it reads as later than 08:30Z.
      observation('a', 'pat-1', '2026-11-27T09:00:00.000+01:00'),
      observation('b', 'pat-1', '2026-11-27T08:30:00.000Z'),
      observation('c', 'pat-1', '2026-11-27T07:45:00.000Z'),
    ]);

    expect(repo.listByPatient('pat-1').map((o) => o.id)).toEqual([
      'b',
      'a',
      'c',
    ]);
  });

  it('adds observations', () => {
    const repo = new InMemoryObservationsRepository();

    repo.addMany([
      observation('a', 'pat-1', '2026-11-27T08:00:00.000Z'),
      observation('b', 'pat-1', '2026-11-27T09:00:00.000Z'),
    ]);

    expect(repo.listByPatient('pat-1').map((o) => o.id)).toEqual(['b', 'a']);
  });
});

describe('seedObservations', () => {
  const patients = seedPatients();
  const observations = seedObservations(patients);

  it('creates 3–6 observations for every patient', () => {
    for (const patient of patients) {
      const count = observations.filter(
        (o) => o.patientId === patient.id,
      ).length;
      expect(count).toBeGreaterThanOrEqual(3);
      expect(count).toBeLessThanOrEqual(6);
    }
  });

  it('only uses the LOINC codes for vital signs', () => {
    const codes = new Set(observations.map((o) => `${o.code} ${o.display}`));

    expect([...codes].sort()).toEqual([
      '8310-5 Body temperature',
      '8462-4 Diastolic blood pressure',
      '8480-6 Systolic blood pressure',
      '8867-4 Heart rate',
    ]);
  });

  it('gives every observation a unique id, a valid time and the seed source', () => {
    expect(new Set(observations.map((o) => o.id)).size).toBe(
      observations.length,
    );
    for (const o of observations) {
      expect(new Date(o.effectiveAt).toISOString()).toBe(o.effectiveAt);
      expect(o.source).toBe('seed');
    }
  });

  it('is the same every time', () => {
    expect(seedObservations(patients)).toEqual(observations);
  });
});
