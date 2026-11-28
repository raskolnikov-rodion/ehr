import { InMemoryPatientsRepository } from './patients-repository';
import { seedPatients } from './seed-patients';

describe('InMemoryPatientsRepository', () => {
  const repo = new InMemoryPatientsRepository(seedPatients());
  const names = (search?: string) =>
    repo.list(search).map((p) => `${p.givenName} ${p.familyName}`);

  it.each([[undefined], [''], ['   ']])(
    'returns everyone for an empty search (%j)',
    (search) => {
      expect(repo.list(search)).toHaveLength(seedPatients().length);
    },
  );

  it('sorts by family name, then given name', () => {
    expect(names().slice(0, 3)).toEqual([
      'Margaret Ashworth',
      'Oliver Ashworth',
      'Aoife Brennan',
    ]);
  });

  it('searches by family name, ignoring case', () => {
    expect(names('ASHWORTH')).toEqual(['Margaret Ashworth', 'Oliver Ashworth']);
  });

  it('searches by given name, ignoring case', () => {
    expect(names('priya')).toEqual(['Priya Raghunathan']);
  });

  it('searches by partial name', () => {
    expect(names('wis')).toEqual(['Lukasz Wisniewski']);
  });

  it('searches by NHS number, with or without spaces', () => {
    expect(names('9990000042')).toEqual(['Thomas Fairweather']);
    expect(names('999 000 0042')).toEqual(['Thomas Fairweather']);
  });

  it('returns nothing when nothing matches', () => {
    expect(repo.list('zzz')).toEqual([]);
  });

  it('gets a patient by id', () => {
    expect(repo.getById('pat-002')?.familyName).toBe('Okonkwo');
    expect(repo.getById('nope')).toBeUndefined();
  });
});

describe('seedPatients', () => {
  const patients = seedPatients();

  it('creates about 20 patients with unique ids and NHS numbers', () => {
    expect(patients.length).toBe(20);
    expect(new Set(patients.map((p) => p.id)).size).toBe(patients.length);
    expect(new Set(patients.map((p) => p.nhsNumber)).size).toBe(
      patients.length,
    );
  });

  it('only uses NHS numbers in the 999 test range', () => {
    for (const { nhsNumber } of patients) {
      expect(nhsNumber).toMatch(/^999\d{7}$/);
    }
  });
});
