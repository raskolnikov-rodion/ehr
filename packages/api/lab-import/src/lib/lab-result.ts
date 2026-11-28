import type { LabId, LabImportRejection, Observation } from '@org/models';
import { findLabTest } from './lab-tests';

/**
 * A result in the standard format, ready to be added to a patient's record.
 * It still names the patient by NHS number, and keeps the lab's sample ID so
 * that duplicates can be found.
 */
export interface NewObservation extends Pick<
  Observation,
  'code' | 'display' | 'value' | 'unit' | 'effectiveAt'
> {
  nhsNumber: string;
  sampleId: string;
}

export interface AdapterResult {
  accepted: NewObservation[];
  rejected: LabImportRejection[];
}

/**
 * Turns one lab's file into standard results. Pure: the same input always
 * gives the same output. Rows that can't be used are rejected with a reason,
 * never guessed at. Throws `InvalidLabFileError` if the file can't be read at
 * all.
 */
export type LabAdapter = (
  raw: string,
  knownNhsNumbers: ReadonlySet<string>,
) => AdapterResult;

/** The whole file is unreadable, so there are no rows to accept or reject. */
export class InvalidLabFileError extends Error {
  override name = 'InvalidLabFileError';
}

/** One result's fields as the lab sent them, before any checks. */
export interface RawLabResult {
  nhsNumber: unknown;
  sampleId: unknown;
  testCode: unknown;
  value: unknown;
  unit: unknown;
  collectedAt: unknown;
}

export type CheckedResult =
  { observation: NewObservation } | { reason: string };

/** A plain decimal, e.g. `5.4` or `-1`. Not `''`, `1e3`, `0x10` or `5,4`. */
const DECIMAL = /^[+-]?(\d+\.?\d*|\.\d+)$/;

/**
 * A date and time with a time zone, e.g. `2026-11-26T07:45:00Z` or
 * `2026-11-26T07:45+01:00`. Without a zone the instant would be a guess.
 */
const DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const DATE_TIME_WITHOUT_ZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;

/** No value at all, or only spaces. */
function isMissing(field: unknown): boolean {
  return (
    field === undefined ||
    field === null ||
    (typeof field === 'string' && field.trim() === '')
  );
}

/** The trimmed text, or `undefined` if the field isn't text. */
function text(field: unknown): string | undefined {
  return typeof field === 'string' ? field.trim() : undefined;
}

/** The field as it was sent, for a reason: `"abc"`, `12` or `true`. */
function quoted(field: unknown): string {
  return JSON.stringify(typeof field === 'string' ? field.trim() : field);
}

/** A JSON number, or a string holding a plain decimal; otherwise `NaN`. */
function toNumber(field: unknown): number {
  if (typeof field === 'number') return field;
  const value = text(field);
  return value !== undefined && DECIMAL.test(value) ? Number(value) : NaN;
}

/** An ISO datetime, or `undefined` if `value` isn't a real date and time. */
function toIsoDateTime(value: string): string | undefined {
  const match = DATE_TIME.exec(value);
  if (!match) return undefined;

  // Seconds are optional.
  const [, y, mo, d, h, mi, s = '0'] = match;
  const [year, month, day, hour, minute, second] = [y, mo, d, h, mi, s].map(
    Number,
  );
  // Date.parse rolls 30 February over to 2 March, so check the date too.
  const date = new Date(Date.UTC(year, month - 1, day));
  const instant = Date.parse(value);
  if (
    Number.isNaN(instant) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return undefined;
  }
  return new Date(instant).toISOString();
}

/**
 * Checks one result from `labId` and converts it to the standard code and
 * unit. Gives the first problem found if it can't be used.
 */
export function checkLabResult(
  labId: LabId,
  raw: RawLabResult,
  knownNhsNumbers: ReadonlySet<string>,
): CheckedResult {
  if (isMissing(raw.testCode)) return { reason: 'Missing test code' };
  const testCode = text(raw.testCode);
  const test =
    testCode === undefined ? undefined : findLabTest(labId, testCode);
  if (!test) return { reason: `Unknown test code ${quoted(raw.testCode)}` };

  if (isMissing(raw.nhsNumber)) return { reason: 'Missing NHS number' };
  const nhsNumber = text(raw.nhsNumber);
  if (nhsNumber === undefined || !knownNhsNumbers.has(nhsNumber)) {
    return { reason: `Unknown NHS number ${quoted(raw.nhsNumber)}` };
  }

  if (isMissing(raw.sampleId)) return { reason: 'Missing sample ID' };
  const sampleId = text(raw.sampleId);
  if (sampleId === undefined) {
    return { reason: `Invalid sample ID ${quoted(raw.sampleId)}` };
  }

  if (isMissing(raw.value)) return { reason: 'Missing value' };
  const value = toNumber(raw.value);
  if (!Number.isFinite(value)) {
    return { reason: `Value ${quoted(raw.value)} is not a number` };
  }
  if (value < 0) {
    return { reason: `Value ${value} is impossible for ${test.display}` };
  }

  if (isMissing(raw.collectedAt)) return { reason: 'Missing collection time' };
  const collectedAt = text(raw.collectedAt);
  const effectiveAt =
    collectedAt === undefined ? undefined : toIsoDateTime(collectedAt);
  if (!effectiveAt) {
    return {
      reason:
        collectedAt !== undefined && DATE_TIME_WITHOUT_ZONE.test(collectedAt)
          ? `Collection time ${quoted(collectedAt)} has no time zone`
          : `Invalid collection time ${quoted(raw.collectedAt)}`,
    };
  }

  const expectedUnits = [...test.fromUnits.keys()].join(' or ');
  if (isMissing(raw.unit)) {
    return {
      reason: `Missing unit for ${test.display} (expected ${expectedUnits})`,
    };
  }
  const unit = text(raw.unit);
  const convert = unit === undefined ? undefined : test.fromUnits.get(unit);
  if (!convert) {
    return {
      reason: `Unexpected unit ${quoted(raw.unit)} for ${test.display} (expected ${expectedUnits})`,
    };
  }

  return {
    observation: {
      nhsNumber,
      sampleId,
      code: test.loinc,
      display: test.display,
      value: convert(value),
      unit: test.unit,
      effectiveAt,
    },
  };
}

/** Sorts checked results into accepted and rejected, numbering rows from 1. */
export function collectResults(
  checked: readonly CheckedResult[],
): AdapterResult {
  const result: AdapterResult = { accepted: [], rejected: [] };
  checked.forEach((item, i) => {
    if ('observation' in item) {
      result.accepted.push(item.observation);
    } else {
      result.rejected.push({ row: i + 1, reason: item.reason });
    }
  });
  return result;
}
