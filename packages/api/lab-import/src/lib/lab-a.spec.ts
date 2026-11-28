import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { seedPatients } from '@org/patients';
import { labAAdapter } from './lab-a';
import { InvalidLabFileError } from './lab-result';

const HEADER = 'nhs_number,sample_id,test_code,result,units,collected_at';
const known = new Set(['9990000018', '9990000026']);

/** A Lab A file with a header row and these rows. */
function csv(...rows: string[]): string {
  return [HEADER, ...rows].join('\n');
}

/** One row, with any of its fields changed. */
function row(fields: Partial<Record<string, string>> = {}): string {
  return [
    fields['nhs'] ?? '9990000018',
    fields['sample'] ?? 'A-1',
    fields['code'] ?? 'GLU',
    fields['value'] ?? '90',
    fields['unit'] ?? 'mg/dL',
    fields['at'] ?? '2026-11-27T07:15:00Z',
  ].join(',');
}

describe('labAAdapter', () => {
  it.each([
    // Glucose is converted from mg/dL, to 1 decimal place.
    ['GLU', '90', 'mg/dL', '15074-8', 'Glucose', 5, 'mmol/L'],
    ['GLU', '99', 'mg/dL', '15074-8', 'Glucose', 5.5, 'mmol/L'],
    ['GLU', '126', 'mg/dL', '15074-8', 'Glucose', 7, 'mmol/L'],
    ['GLU', '0', 'mg/dL', '15074-8', 'Glucose', 0, 'mmol/L'],
    ['GLU', '5.4', 'mmol/L', '15074-8', 'Glucose', 5.4, 'mmol/L'],
    ['HBA1C', '48', 'mmol/mol', '59261-8', 'HbA1c', 48, 'mmol/mol'],
    ['K', '4.2', 'mmol/L', '2823-3', 'Potassium', 4.2, 'mmol/L'],
    ['NA', '138', 'mmol/L', '2951-2', 'Sodium', 138, 'mmol/L'],
  ])(
    'converts %s %s %s to LOINC %s, %s %s %s',
    (code, value, unit, loinc, display, expectedValue, expectedUnit) => {
      const { accepted, rejected } = labAAdapter(
        csv(row({ code, value, unit })),
        known,
      );

      expect(rejected).toEqual([]);
      expect(accepted).toEqual([
        {
          nhsNumber: '9990000018',
          sampleId: 'A-1',
          code: loinc,
          display,
          value: expectedValue,
          unit: expectedUnit,
          effectiveAt: '2026-11-27T07:15:00.000Z',
        },
      ]);
    },
  );

  it.each([
    ['the test code is unknown', { code: 'CRP' }, 'Unknown test code "CRP"'],
    [
      'the test code is a LOINC code',
      { code: '2823-3' },
      'Unknown test code "2823-3"',
    ],
    [
      'the test code is in the wrong case',
      { code: 'glu' },
      'Unknown test code "glu"',
    ],
    ['the test code is missing', { code: '' }, 'Missing test code'],
    [
      'the NHS number is unknown',
      { nhs: '9990009999' },
      'Unknown NHS number "9990009999"',
    ],
    [
      'the NHS number has spaces',
      { nhs: '999 000 0018' },
      'Unknown NHS number "999 000 0018"',
    ],
    ['the NHS number is missing', { nhs: '' }, 'Missing NHS number'],
    ['the sample ID is missing', { sample: '' }, 'Missing sample ID'],
    [
      'the value is text',
      { value: 'haemolysed' },
      'Value "haemolysed" is not a number',
    ],
    [
      'the value has two decimal points',
      { value: '4.2.1' },
      'Value "4.2.1" is not a number',
    ],
    [
      'the value has a comparator',
      { value: '<0.5' },
      'Value "<0.5" is not a number',
    ],
    [
      'the value is in exponent form',
      { value: '1e2' },
      'Value "1e2" is not a number',
    ],
    ['the value is missing', { value: '' }, 'Missing value'],
    [
      'the value is negative',
      { value: '-5' },
      'Value -5 is impossible for Glucose',
    ],
    [
      'the date does not exist',
      { at: '2026-02-30T08:00:00Z' },
      'Invalid collection time "2026-02-30T08:00:00Z"',
    ],
    [
      'the time does not exist',
      { at: '2026-11-27T24:30:00Z' },
      'Invalid collection time "2026-11-27T24:30:00Z"',
    ],
    [
      'the date is not ISO',
      { at: '27/11/2026 08:00' },
      'Invalid collection time "27/11/2026 08:00"',
    ],
    [
      'the time has no time zone',
      { at: '2026-11-27T08:00:00' },
      'Collection time "2026-11-27T08:00:00" has no time zone',
    ],
    ['the date is missing', { at: '' }, 'Missing collection time'],
    [
      'the unit is wrong for the test',
      { unit: 'mg/L' },
      'Unexpected unit "mg/L" for Glucose (expected mmol/L or mg/dL)',
    ],
    [
      'the unit is in the wrong case',
      { unit: 'MG/DL' },
      'Unexpected unit "MG/DL" for Glucose (expected mmol/L or mg/dL)',
    ],
    [
      'the unit is missing',
      { unit: '' },
      'Missing unit for Glucose (expected mmol/L or mg/dL)',
    ],
  ])('rejects a row when %s', (_, fields, reason) => {
    expect(labAAdapter(csv(row(fields)), known)).toEqual({
      accepted: [],
      rejected: [{ row: 1, reason }],
    });
  });

  it('rejects HbA1c as a percentage rather than converting it', () => {
    const { rejected } = labAAdapter(
      csv(row({ code: 'HBA1C', value: '6.5', unit: '%' })),
      known,
    );

    expect(rejected).toEqual([
      { row: 1, reason: 'Unexpected unit "%" for HbA1c (expected mmol/mol)' },
    ]);
  });

  it.each([
    ['too few', '9990000018,A-1,GLU,90,mg/dL', 5],
    ['too many', `${row()},extra`, 7],
  ])('rejects a row with %s columns', (_, line, found) => {
    expect(labAAdapter(csv(line), known).rejected).toEqual([
      { row: 1, reason: `Expected 6 columns, found ${found}` },
    ]);
  });

  it('accepts times with an offset, and stores them in UTC', () => {
    const { accepted } = labAAdapter(
      csv(row({ at: '2026-11-27T08:15+01:00' })),
      known,
    );

    expect(accepted[0].effectiveAt).toBe('2026-11-27T07:15:00.000Z');
  });

  it('ignores spaces around fields', () => {
    const { accepted } = labAAdapter(
      csv(' 9990000018 , A-1 , K , 4.2 , mmol/L , 2026-11-27T07:15:00Z '),
      known,
    );

    expect(accepted).toMatchObject([
      { nhsNumber: '9990000018', sampleId: 'A-1', code: '2823-3', value: 4.2 },
    ]);
  });

  it('numbers rows from 1 after the header, in a mixed file', () => {
    const { accepted, rejected } = labAAdapter(
      csv(
        row({ sample: 'A-1' }),
        row({ code: 'XYZ' }),
        row({
          sample: 'A-2',
          nhs: '9990000026',
          code: 'K',
          value: '3.9',
          unit: 'mmol/L',
        }),
        row({ value: '-1' }),
        row({ nhs: '9990009999' }),
      ),
      known,
    );

    expect(accepted.map((o) => [o.sampleId, o.code, o.value])).toEqual([
      ['A-1', '15074-8', 5],
      ['A-2', '2823-3', 3.9],
    ]);
    expect(rejected).toEqual([
      { row: 2, reason: 'Unknown test code "XYZ"' },
      { row: 4, reason: 'Value -1 is impossible for Glucose' },
      { row: 5, reason: 'Unknown NHS number "9990009999"' },
    ]);
  });

  it('reads Windows line endings and a byte order mark, and skips blank lines', () => {
    const file = `${String.fromCharCode(0xfeff)}${HEADER}\r\n${row()}\r\n\r\n${row({ value: 'x' })}\r\n`;

    expect(labAAdapter(file, known)).toEqual({
      accepted: [expect.objectContaining({ value: 5 })],
      rejected: [{ row: 2, reason: 'Value "x" is not a number' }],
    });
  });

  it('accepts a file with no results', () => {
    expect(labAAdapter(`${HEADER}\n`, known)).toEqual({
      accepted: [],
      rejected: [],
    });
  });

  it.each([
    ['empty', '', 'The file is empty'],
    ['blank', ' \n\n', 'The file is empty'],
    [
      'missing its header',
      row(),
      'Expected a CSV header row of nhs_number,sample_id,test_code,result,units,collected_at',
    ],
    [
      'JSON',
      '[]',
      'Expected a CSV header row of nhs_number,sample_id,test_code,result,units,collected_at',
    ],
  ])('rejects the whole file when it is %s', (_, file, message) => {
    expect(() => labAAdapter(file, known)).toThrow(
      new InvalidLabFileError(message),
    );
  });

  it('is the same every time', () => {
    const file = csv(row(), row({ code: 'XYZ' }));

    expect(labAAdapter(file, known)).toEqual(labAAdapter(file, known));
  });

  describe('the example file', () => {
    const file = readFileSync(
      join(__dirname, '../../../../../fixtures/labs/lab-a.csv'),
      'utf8',
    );
    const seeded = new Set(seedPatients().map((p) => p.nhsNumber));

    it('has a good result for each test, and a bad row for each reason', () => {
      const { accepted, rejected } = labAAdapter(file, seeded);

      // Row 9 repeats row 4. Spotting that is the importer's job.
      expect(accepted).toHaveLength(9);
      expect(rejected).toEqual([
        { row: 10, reason: 'Unknown test code "CRP"' },
        { row: 11, reason: 'Unknown NHS number "9990009999"' },
        { row: 12, reason: 'Value "haemolysed" is not a number' },
        { row: 13, reason: 'Value -140 is impossible for Sodium' },
        { row: 14, reason: 'Invalid collection time "2026-11-31T09:00:00Z"' },
        {
          row: 15,
          reason: 'Unexpected unit "%" for HbA1c (expected mmol/mol)',
        },
      ]);
    });
  });
});
