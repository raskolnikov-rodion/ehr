import type { AuditAction, Patient } from '@org/models';

/** `9990000018` → `999 000 0018`, the usual way NHS numbers are shown. */
export function formatNhsNumber(nhsNumber: string): string {
  return /^\d{10}$/.test(nhsNumber)
    ? `${nhsNumber.slice(0, 3)} ${nhsNumber.slice(3, 6)} ${nhsNumber.slice(6)}`
    : nhsNumber;
}

/** Family then given name initials, as avatars show them. */
export function patientInitials({
  familyName,
  givenName,
}: Pick<Patient, 'familyName' | 'givenName'>): string {
  return (familyName[0] + givenName[0]).toUpperCase();
}

/**
 * Age in whole years on `today`, from an ISO date of birth. Someone born on
 * 29 February has their birthday on 1 March in non-leap years.
 */
export function ageOn(dateOfBirth: string, today: Date): number {
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const thisMonth = today.getMonth() + 1;
  const beforeBirthday =
    thisMonth < month || (thisMonth === month && today.getDate() < day);
  return today.getFullYear() - year - (beforeBirthday ? 1 : 0);
}

const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  'view-list': 'Viewed the patient list',
  'view-patient': 'Viewed the record',
  'import-labs': 'Imported lab results',
  'create-order': 'Placed a medication order',
};

/** How an audit action is described to users. */
export function auditActionLabel(action: AuditAction): string {
  return AUDIT_ACTION_LABELS[action];
}
