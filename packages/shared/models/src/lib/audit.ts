import type { Role } from './auth';

export type AuditAction =
  'view-list' | 'view-patient' | 'import-labs' | 'create-order';

/** One access to patient data. Audit events are never changed or deleted. */
export interface AuditEvent {
  id: string;
  /** ISO datetime of the access. */
  at: string;
  userId: string;
  /** The user's name and role when the event happened, kept as they were. */
  userName: string;
  role: Role;
  action: AuditAction;
  /** The kind of thing accessed, e.g. `Patient`. */
  resourceType: string;
  resourceId?: string;
  /** The patient whose data was accessed, if there was one. */
  patientId?: string;
}
