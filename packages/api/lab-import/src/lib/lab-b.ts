import {
  type CheckedResult,
  checkLabResult,
  collectResults,
  InvalidLabFileError,
  type LabAdapter,
} from './lab-result';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** `object[key]` if `object` is an object, otherwise `undefined`. */
function field(object: unknown, key: string): unknown {
  return isObject(object) ? object[key] : undefined;
}

/**
 * Lab B sends a JSON array of results, coded with LOINC:
 * `{ patient: { nhsNumber }, sampleId, test: { loinc, name }, value, unit,
 * collectedAt }`. The test's `name` is ignored: the code decides the test.
 */
export const labBAdapter: LabAdapter = (raw, knownNhsNumbers) => {
  let items: unknown;
  try {
    items = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch {
    throw new InvalidLabFileError(
      raw.trim() ? 'The file is not valid JSON' : 'The file is empty',
    );
  }
  if (!Array.isArray(items)) {
    throw new InvalidLabFileError('Expected a JSON array of results');
  }

  return collectResults(
    items.map((item: unknown): CheckedResult =>
      isObject(item)
        ? checkLabResult(
            'lab-b',
            {
              nhsNumber: field(item['patient'], 'nhsNumber'),
              sampleId: item['sampleId'],
              testCode: field(item['test'], 'loinc'),
              value: item['value'],
              unit: item['unit'],
              collectedAt: item['collectedAt'],
            },
            knownNhsNumbers,
          )
        : { reason: 'Expected a result object' },
    ),
  );
};
