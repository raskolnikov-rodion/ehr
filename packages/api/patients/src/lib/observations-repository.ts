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
    return this.observations
      .filter((observation) => observation.patientId === patientId)
      .sort((a, b) => b.effectiveAt.localeCompare(a.effectiveAt));
  }

  addMany(observations: readonly Observation[]): void {
    this.observations.push(...observations);
  }
}
