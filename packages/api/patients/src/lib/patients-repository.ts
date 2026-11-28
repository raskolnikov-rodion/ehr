import type { Patient } from '@org/models';

export interface PatientsRepository {
  /**
   * Patients sorted by family name, then given name. A search matches the
   * given name, family name or NHS number, ignoring case.
   */
  list(search?: string): Patient[];
  getById(id: string): Patient | undefined;
}

export class InMemoryPatientsRepository implements PatientsRepository {
  private readonly patients: Patient[];

  constructor(patients: readonly Patient[] = []) {
    this.patients = [...patients].sort(
      (a, b) =>
        a.familyName.localeCompare(b.familyName) ||
        a.givenName.localeCompare(b.givenName),
    );
  }

  list(search?: string): Patient[] {
    const term = search?.trim().toLowerCase();
    if (!term) return [...this.patients];

    // NHS numbers are often written with spaces ("999 000 0018").
    const digits = term.replace(/\s+/g, '');

    return this.patients.filter(
      (patient) =>
        patient.givenName.toLowerCase().includes(term) ||
        patient.familyName.toLowerCase().includes(term) ||
        patient.nhsNumber.includes(digits),
    );
  }

  getById(id: string): Patient | undefined {
    return this.patients.find((patient) => patient.id === id);
  }
}
