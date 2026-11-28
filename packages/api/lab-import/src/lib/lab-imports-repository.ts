import type { LabId, LabImportResult } from '@org/models';

/** One file imported from a lab. */
export interface LabImport {
  id: string;
  labId: LabId;
  /** ISO datetime. */
  importedAt: string;
  /** The id of the user who imported the file. */
  importedBy: string;
  /** The file exactly as it was received. */
  raw: string;
  result: LabImportResult;
}

/**
 * Identifies a lab result, so the same result is never imported twice. A
 * sample can be tested for several things, so the test is part of the key.
 */
export function resultKey(
  labId: LabId,
  sampleId: string,
  loinc: string,
): string {
  // JSON, rather than joining with a separator a sample ID might contain.
  return JSON.stringify([labId, sampleId, loinc]);
}

export interface LabImportsRepository {
  /** Whether an earlier import already accepted the result with this key. */
  hasResult(key: string): boolean;
  /** Stores an import, with the keys of the results it accepted. */
  add(labImport: LabImport, acceptedKeys: readonly string[]): void;
  getById(id: string): LabImport | undefined;
}

export class InMemoryLabImportsRepository implements LabImportsRepository {
  private readonly imports = new Map<string, LabImport>();
  private readonly resultKeys = new Set<string>();

  hasResult(key: string): boolean {
    return this.resultKeys.has(key);
  }

  add(labImport: LabImport, acceptedKeys: readonly string[]): void {
    // Copy in and copy out, so no caller holds a reference to a stored import.
    this.imports.set(labImport.id, structuredClone(labImport));
    for (const key of acceptedKeys) this.resultKeys.add(key);
  }

  getById(id: string): LabImport | undefined {
    const labImport = this.imports.get(id);
    return labImport && structuredClone(labImport);
  }
}
