import type { LabId } from '@org/models';

/** mg/dL of glucose per mmol/L (glucose's molar mass is 180.16 g/mol). */
const GLUCOSE_MG_DL_PER_MMOL_L = 18.016;

const unchanged = (value: number) => value;

export interface LabTest {
  /** The LOINC code results are stored under. */
  loinc: string;
  display: string;
  /** The one unit every stored result of this test is in. */
  unit: string;
  /** Each lab's own code for this test. */
  codes: Readonly<Record<LabId, string>>;
  /**
   * The units a lab may send, each with how to convert a value to `unit`.
   * A result in any other unit is rejected.
   */
  fromUnits: ReadonlyMap<string, (value: number) => number>;
}

/**
 * The tests that can be imported, and how each lab names them. Both labs'
 * adapters map codes and units through this one table.
 */
export const LAB_TESTS: readonly LabTest[] = [
  {
    // Molar concentration. Mass concentration (mg/dL) is LOINC 2345-7.
    loinc: '15074-8',
    display: 'Glucose',
    unit: 'mmol/L',
    codes: { 'lab-a': 'GLU', 'lab-b': '15074-8' },
    fromUnits: new Map([
      ['mmol/L', unchanged],
      [
        'mg/dL',
        (mgPerDl) => Math.round((mgPerDl / GLUCOSE_MG_DL_PER_MMOL_L) * 10) / 10,
      ],
    ]),
  },
  {
    // The IFCC measure UK labs report. The older percentage is LOINC 4548-4.
    loinc: '59261-8',
    display: 'HbA1c',
    unit: 'mmol/mol',
    codes: { 'lab-a': 'HBA1C', 'lab-b': '59261-8' },
    fromUnits: new Map([['mmol/mol', unchanged]]),
  },
  {
    loinc: '2823-3',
    display: 'Potassium',
    unit: 'mmol/L',
    codes: { 'lab-a': 'K', 'lab-b': '2823-3' },
    fromUnits: new Map([['mmol/L', unchanged]]),
  },
  {
    loinc: '2951-2',
    display: 'Sodium',
    unit: 'mmol/L',
    codes: { 'lab-a': 'NA', 'lab-b': '2951-2' },
    fromUnits: new Map([['mmol/L', unchanged]]),
  },
];

/** The test a lab means by `code`, if it is one we import. Case matters. */
export function findLabTest(labId: LabId, code: string): LabTest | undefined {
  return LAB_TESTS.find((test) => test.codes[labId] === code);
}
