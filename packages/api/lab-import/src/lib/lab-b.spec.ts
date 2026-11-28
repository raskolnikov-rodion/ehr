import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { seedPatients } from '@org/patients';
import { labBAdapter } from './lab-b';
import { InvalidLabFileError } from './lab-result';

const known = new Set(['9990000018', '9990000026']);

/** One result, with any of its fields changed. */
function result(fields: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    patient: { nhsNumber: '9990000018' },
    sampleId: 'B-1',
    test: { loinc: '15074-8', name: 'Glucose' },
    value: 5.4,
    unit: 'mmol/L',
    collectedAt: '2026-11-27T10:10:00+00:00',
    ...fields,
  };
}

function json(...results: unknown[]): string {
  return JSON.stringify(results);
}

const test = (loinc: string | number) => ({
  test: { loinc, name: 'Whatever' },
});

describe('labBAdapter', () => {
  it.each([
    ['15074-8', 5.4, 'mmol/L', 'Glucose', 5.4, 'mmol/L'],
    // Not Lab B's usual unit, but one we know how to convert.
    ['15074-8', 99, 'mg/dL', 'Glucose', 5.5, 'mmol/L'],
    ['59261-8', 44, 'mmol/mol', 'HbA1c', 44, 'mmol/mol'],
    ['2823-3', 4.6, 'mmol/L', 'Potassium', 4.6, 'mmol/L'],
    ['2951-2', 141, 'mmol/L', 'Sodium', 141, 'mmol/L'],
  ])(
    'converts LOINC %s %s %s to %s %s %s',
    (loinc, value, unit, display, expectedValue, expectedUnit) => {
      const { accepted, rejected } = labBAdapter(
        json(result({ ...test(loinc), value, unit })),
        known,
      );

      expect(rejected).toEqual([]);
      expect(accepted).toEqual([
        {
          nhsNumber: '9990000018',
          sampleId: 'B-1',
          code: loinc,
          display,
          value: expectedValue,
          unit: expectedUnit,
          effectiveAt: '2026-11-27T10:10:00.000Z',
        },
      ]);
    },
  );

  it('accepts a value sent as a decimal string', () => {
    const { accepted } = labBAdapter(json(result({ value: '5.4' })), known);

    expect(accepted[0].value).toBe(5.4);
  });

  it('decides the test by its code, not its name', () => {
    const { accepted } = labBAdapter(
      json(result({ test: { loinc: '2823-3', name: 'Glucose' }, value: 4 })),
      known,
    );

    expect(accepted[0]).toMatchObject({ code: '2823-3', display: 'Potassium' });
  });

  it.each([
    ['the test code is unknown', test('1742-6'), 'Unknown test code "1742-6"'],
    ['the test code is a Lab A code', test('GLU'), 'Unknown test code "GLU"'],
    [
      'the test code is missing',
      { test: { name: 'Glucose' } },
      'Missing test code',
    ],
    ['the test is missing', { test: undefined }, 'Missing test code'],
    [
      'the NHS number is unknown',
      { patient: { nhsNumber: '9990009999' } },
      'Unknown NHS number "9990009999"',
    ],
    [
      'the NHS number is a JSON number',
      { patient: { nhsNumber: 9990000018 } },
      'Unknown NHS number 9990000018',
    ],
    ['the patient is missing', { patient: null }, 'Missing NHS number'],
    ['the sample ID is missing', { sampleId: undefined }, 'Missing sample ID'],
    [
      'the sample ID is a JSON number',
      { sampleId: 77001 },
      'Invalid sample ID 77001',
    ],
    ['the value is blank', { value: '  ' }, 'Missing value'],
    ['the test code is a JSON number', test(15074), 'Unknown test code 15074'],
    [
      'the unit is not text',
      { unit: ['mmol/L'] },
      'Unexpected unit ["mmol/L"] for Glucose (expected mmol/L or mg/dL)',
    ],
    [
      'the value is text',
      { value: 'pending' },
      'Value "pending" is not a number',
    ],
    ['the value is a boolean', { value: true }, 'Value true is not a number'],
    [
      'the value is an object',
      { value: { amount: 5 } },
      'Value {"amount":5} is not a number',
    ],
    ['the value is null', { value: null }, 'Missing value'],
    ['the value is missing', { value: undefined }, 'Missing value'],
    [
      'the value is negative',
      { value: -4.1 },
      'Value -4.1 is impossible for Glucose',
    ],
    [
      'the date is not ISO',
      { collectedAt: '27/11/2026 11:35' },
      'Invalid collection time "27/11/2026 11:35"',
    ],
    [
      'the date is a timestamp',
      { collectedAt: 1795680000000 },
      'Invalid collection time 1795680000000',
    ],
    [
      'the time has no time zone',
      { collectedAt: '2026-11-27T11:35' },
      'Collection time "2026-11-27T11:35" has no time zone',
    ],
    [
      'the unit is wrong for the test',
      { ...test('2823-3'), unit: 'mEq/L' },
      'Unexpected unit "mEq/L" for Potassium (expected mmol/L)',
    ],
    [
      'the unit is missing',
      { unit: undefined },
      'Missing unit for Glucose (expected mmol/L or mg/dL)',
    ],
  ])('rejects a result when %s', (_, fields, reason) => {
    expect(labBAdapter(json(result(fields)), known)).toEqual({
      accepted: [],
      rejected: [{ row: 1, reason }],
    });
  });

  it.each([
    ['a string', 'GLU 5.4'],
    ['null', null],
    ['an array', [1, 2]],
  ])('rejects a result that is %s', (_, item) => {
    expect(labBAdapter(json(item), known).rejected).toEqual([
      { row: 1, reason: 'Expected a result object' },
    ]);
  });

  it('numbers results from 1, in a mixed file', () => {
    const { accepted, rejected } = labBAdapter(
      json(
        result({ sampleId: 'B-1' }),
        result({ ...test('XYZ') }),
        result({ sampleId: 'B-2', patient: { nhsNumber: '9990000026' } }),
        result({ value: 'n/a' }),
      ),
      known,
    );

    expect(accepted.map((o) => [o.nhsNumber, o.sampleId])).toEqual([
      ['9990000018', 'B-1'],
      ['9990000026', 'B-2'],
    ]);
    expect(rejected).toEqual([
      { row: 2, reason: 'Unknown test code "XYZ"' },
      { row: 4, reason: 'Value "n/a" is not a number' },
    ]);
  });

  it('reads a file with a byte order mark', () => {
    const file = String.fromCharCode(0xfeff) + json(result());

    expect(labBAdapter(file, known).accepted).toHaveLength(1);
  });

  it.each([
    ['empty', '', 'The file is empty'],
    ['not JSON', 'nhs_number,sample_id', 'The file is not valid JSON'],
    ['cut short', json(result()).slice(0, 40), 'The file is not valid JSON'],
    [
      'an object, not an array',
      JSON.stringify(result()),
      'Expected a JSON array of results',
    ],
  ])('rejects the whole file when it is %s', (_, file, message) => {
    expect(() => labBAdapter(file, known)).toThrow(
      new InvalidLabFileError(message),
    );
  });

  describe('the example file', () => {
    const file = readFileSync(
      join(__dirname, '../../../../../fixtures/labs/lab-b.json'),
      'utf8',
    );
    const seeded = new Set(seedPatients().map((p) => p.nhsNumber));

    it('has a good result for each test, and a bad result for each reason', () => {
      const { accepted, rejected } = labBAdapter(file, seeded);

      // Result 8 repeats result 6. Spotting that is the importer's job.
      expect(accepted).toHaveLength(8);
      expect(rejected).toEqual([
        { row: 9, reason: 'Unknown test code "1742-6"' },
        { row: 10, reason: 'Unknown NHS number "9990009999"' },
        { row: 11, reason: 'Value "pending" is not a number' },
        { row: 12, reason: 'Value -4.1 is impossible for Glucose' },
        { row: 13, reason: 'Invalid collection time "27/11/2026 11:35"' },
        {
          row: 14,
          reason: 'Unexpected unit "mEq/L" for Potassium (expected mmol/L)',
        },
      ]);
    });
  });
});
