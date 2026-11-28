import type { User } from '@org/models';

/** Hard-coded demo users. There are no passwords: this is a fake login. */
export const USERS: readonly User[] = [
  { id: 'dr-gus', name: 'Dr Gus Oliveira', role: 'doctor' },
  { id: 'nurse-annie', name: 'Nurse Annie Baines', role: 'nurse' },
];

export function findUser(id: unknown): User | undefined {
  return USERS.find((user) => user.id === id);
}
