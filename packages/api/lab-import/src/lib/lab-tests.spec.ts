import { LAB_IDS } from '@org/models';
import { findLabTest, LAB_TESTS } from './lab-tests';

describe('LAB_TESTS', () => {
  it('gives every test its own LOINC code', () => {
    const codes = LAB_TESTS.map((test) => test.loinc);

    expect(new Set(codes).size).toBe(codes.length);
  });

  it.each(LAB_IDS)('gives every test its own %s code', (labId) => {
    const codes = LAB_TESTS.map((test) => test.codes[labId]);

    expect(new Set(codes).size).toBe(codes.length);
  });

  it('accepts each test in its own unit, unchanged', () => {
    for (const test of LAB_TESTS) {
      expect(test.fromUnits.get(test.unit)?.(12.3)).toBe(12.3);
    }
  });

  it.each([
    [90, 5],
    [100, 5.6],
    [180.16, 10],
    [400, 22.2],
  ])('converts glucose of %s mg/dL to %s mmol/L', (mgPerDl, mmolPerL) => {
    const glucose = LAB_TESTS.find((test) => test.display === 'Glucose');

    expect(glucose?.fromUnits.get('mg/dL')?.(mgPerDl)).toBe(mmolPerL);
  });
});

describe('findLabTest', () => {
  it("finds a test by the lab's own code", () => {
    expect(findLabTest('lab-a', 'K')?.loinc).toBe('2823-3');
    expect(findLabTest('lab-b', '2823-3')?.loinc).toBe('2823-3');
  });

  it("doesn't find a test by another lab's code", () => {
    expect(findLabTest('lab-a', '2823-3')).toBeUndefined();
    expect(findLabTest('lab-b', 'K')).toBeUndefined();
  });
});
