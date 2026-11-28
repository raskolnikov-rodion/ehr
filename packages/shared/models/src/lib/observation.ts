import type { Patient } from './patient';

export interface Observation {
  id: string;
  patientId: string;
  /** LOINC code, e.g. `8867-4` for heart rate. */
  code: string;
  display: string;
  value: number;
  unit: string;
  /** ISO datetime, e.g. `2026-11-27T08:00:00.000Z`. */
  effectiveAt: string;
  source: 'seed' | 'lab-import';
}

export interface PatientDetail {
  patient: Patient;
  /** Newest first. */
  observations: Observation[];
}
