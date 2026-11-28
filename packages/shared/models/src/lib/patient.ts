export interface Patient {
  id: string;
  /** 10 digits, no spaces. Demo data uses the 999 test range only. */
  nhsNumber: string;
  givenName: string;
  familyName: string;
  /** ISO date, e.g. `1954-03-12`. */
  dateOfBirth: string;
  sex: 'female' | 'male' | 'other' | 'unknown';
  ward?: string;
  allergies: string[];
}
