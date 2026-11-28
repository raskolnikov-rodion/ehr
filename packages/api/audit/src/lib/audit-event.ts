import { randomUUID } from 'node:crypto';
import type { AuditEvent, User } from '@org/models';

export type AuditDetails = Pick<
  AuditEvent,
  'action' | 'resourceType' | 'resourceId' | 'patientId'
>;

/** A new event for `user` doing something now. */
export function createAuditEvent(
  user: User,
  details: AuditDetails,
  now: Date = new Date(),
): AuditEvent {
  return {
    id: randomUUID(),
    at: now.toISOString(),
    userId: user.id,
    userName: user.name,
    role: user.role,
    ...details,
  };
}
