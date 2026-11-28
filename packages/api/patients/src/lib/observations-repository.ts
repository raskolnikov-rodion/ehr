import type { Observation } from '@org/models';

export interface ObservationsRepository {
  /** A patient's observations, newest first. */
  listByPatient(patientId: string): Observation[];
  addMany(observations: readonly Observation[]): void;
}

export class InMemoryObservationsRepository implements ObservationsRepository {
  private readonly observations: Observation[] = [];

  constructor(observations: readonly Observation[] = []) {
    this.addMany(observations);
  }

  listByPatient(patientId: string): Observation[] {
    return (
      this.observations
        .filter((observation) => observation.patientId === patientId)
        // Compare instants, not strings: ISO datetimes may carry an offset.
        .sort((a, b) => Date.parse(b.effectiveAt) - Date.parse(a.effectiveAt))
    );
  }

  addMany(observations: readonly Observation[]): void {
    this.observations.push(...observations);
  }
}
