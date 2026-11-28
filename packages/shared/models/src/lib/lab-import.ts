/** The labs that results can be imported from. */
export const LAB_IDS = ['lab-a', 'lab-b'] as const;

export type LabId = (typeof LAB_IDS)[number];

export interface LabImportRejection {
  /** The result's position in the file, from 1, not counting a header row. */
  row: number;
  reason: string;
}

/** What `POST /api/labs/:labId/import` returns. */
export interface LabImportResult {
  importId: string;
  /** Results added to patients' records. */
  accepted: number;
  /** Results already imported, by this file or an earlier one. Not added again. */
  duplicates: number;
  rejected: LabImportRejection[];
}
