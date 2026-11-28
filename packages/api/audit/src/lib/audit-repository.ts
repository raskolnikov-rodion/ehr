import type { AuditEvent } from '@org/models';

export interface AuditFilter {
  patientId?: string;
}

/**
 * An append-only log. There is deliberately no update or delete: an audit
 * trail is only trustworthy if nothing can rewrite it.
 */
export interface AuditRepository {
  append(event: AuditEvent): void;
  /** Matching events, newest first. */
  list(filter: AuditFilter): AuditEvent[];
}

export class InMemoryAuditRepository implements AuditRepository {
  /** Oldest first, in the order they were appended. */
  private readonly events: AuditEvent[] = [];

  append(event: AuditEvent): void {
    // Copy in and copy out, so no caller holds a reference to a stored event.
    this.events.push({ ...event });
  }

  list({ patientId }: AuditFilter): AuditEvent[] {
    // Append order is time order, and it breaks ties between events recorded
    // in the same millisecond, so reverse it rather than sorting by `at`.
    return this.events
      .filter(
        (event) => patientId === undefined || event.patientId === patientId,
      )
      .map((event) => ({ ...event }))
      .reverse();
  }
}
