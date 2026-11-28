export interface MedicationOrder {
  id: string;
  patientId: string;
  drug: string;
  dose: string;
  route: string;
  frequency: string;
  /** The name of the doctor who placed the order, as it was then. */
  orderedBy: string;
  /** ISO datetime. */
  createdAt: string;
}

/** The body of `POST /api/patients/:id/orders`. */
export type NewMedicationOrder = Pick<
  MedicationOrder,
  'drug' | 'dose' | 'route' | 'frequency'
>;
