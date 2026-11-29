import type { User } from '@org/models';

/** Hard-coded demo users. There are no passwords: this is a fake login. */
export const USERS: readonly User[] = [
  { id: 'dr-nathan', name: 'Dr Nathan Harrison', role: 'doctor' },
  { id: 'nurse-ariel', name: 'Nurse Ariel Porter', role: 'nurse' },
];

export function findUser(id: unknown): User | undefined {
  return USERS.find((user) => user.id === id);
}
