import {
  type CheckedResult,
  checkLabResult,
  collectResults,
  InvalidLabFileError,
  type LabAdapter,
} from './lab-result';

const COLUMNS = [
  'nhs_number',
  'sample_id',
  'test_code',
  'result',
  'units',
  'collected_at',
] as const;

/**
 * Lab A sends CSV with a header row and its own test codes. Fields are never
 * quoted, so a comma always separates fields. Blank lines are ignored and not
 * counted as rows.
 */
export const labAAdapter: LabAdapter = (raw, knownNhsNumbers) => {
  const [header, ...lines] = raw
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '');

  if (header === undefined) throw new InvalidLabFileError('The file is empty');
  if (
    header
      .split(',')
      .map((cell) => cell.trim())
      .join() !== COLUMNS.join()
  ) {
    throw new InvalidLabFileError(
      `Expected a CSV header row of ${COLUMNS.join(',')}`,
    );
  }

  return collectResults(
    lines.map((line): CheckedResult => {
      const cells = line.split(',');
      if (cells.length !== COLUMNS.length) {
        return {
          reason: `Expected ${COLUMNS.length} columns, found ${cells.length}`,
        };
      }
      const [nhsNumber, sampleId, testCode, value, unit, collectedAt] = cells;
      return checkLabResult(
        'lab-a',
        { nhsNumber, sampleId, testCode, value, unit, collectedAt },
        knownNhsNumbers,
      );
    }),
  );
};
