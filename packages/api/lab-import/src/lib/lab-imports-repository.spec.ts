import {
  InMemoryLabImportsRepository,
  type LabImport,
  resultKey,
} from './lab-imports-repository';

function labImport(id: string): LabImport {
  return {
    id,
    labId: 'lab-a',
    importedAt: '2026-11-28T09:00:00.000Z',
    importedBy: 'dr-nathan',
    raw: 'nhs_number,sample_id,test_code,result,units,collected_at\n',
    result: { importId: id, accepted: 0, duplicates: 0, rejected: [] },
  };
}

describe('resultKey', () => {
  it('differs by lab, sample and test', () => {
    const keys = [
      resultKey('lab-a', 'S-1', '2823-3'),
      resultKey('lab-b', 'S-1', '2823-3'),
      resultKey('lab-a', 'S-2', '2823-3'),
      resultKey('lab-a', 'S-1', '2951-2'),
    ];

    expect(new Set(keys).size).toBe(4);
  });

  it("can't be confused by a sample ID that contains a separator", () => {
    expect(resultKey('lab-a', 'S|1', '2823-3')).not.toBe(
      resultKey('lab-a', 'S', '1|2823-3'),
    );
  });
});

describe('InMemoryLabImportsRepository', () => {
  it('stores an import with its raw file', () => {
    const repo = new InMemoryLabImportsRepository();
    const stored = labImport('imp-1');

    repo.add(stored, []);

    expect(repo.getById('imp-1')).toEqual(stored);
    expect(repo.getById('imp-2')).toBeUndefined();
  });

  it('remembers the results an import accepted', () => {
    const repo = new InMemoryLabImportsRepository();
    const key = resultKey('lab-a', 'S-1', '2823-3');

    expect(repo.hasResult(key)).toBe(false);
    repo.add(labImport('imp-1'), [key]);

    expect(repo.hasResult(key)).toBe(true);
    expect(repo.hasResult(resultKey('lab-a', 'S-2', '2823-3'))).toBe(false);
  });

  it('keeps copies, so changing an import afterwards changes nothing stored', () => {
    const repo = new InMemoryLabImportsRepository();
    const added = labImport('imp-1');
    repo.add(added, []);

    added.result.rejected.push({ row: 1, reason: 'Changed' });
    const read = repo.getById('imp-1');
    if (read) read.raw = 'changed';

    expect(repo.getById('imp-1')).toEqual(labImport('imp-1'));
  });
});
