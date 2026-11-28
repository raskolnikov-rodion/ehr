import type { MedicationOrder } from '@org/models';

/**
 * Fixed orders for seeded patients, oldest first, so there is something to
 * see before anyone places an order. None clash with the patient's allergies.
 */
export function seedOrders(): MedicationOrder[] {
  return [
    {
      id: 'ord-001',
      patientId: 'pat-002',
      drug: 'Bisoprolol',
      dose: '2.5 mg',
      route: 'Oral',
      frequency: 'Once daily',
      orderedBy: 'Dr Nathan Harrison',
      createdAt: '2026-11-26T09:30:00.000Z',
    },
    {
      id: 'ord-002',
      patientId: 'pat-002',
      drug: 'Atorvastatin',
      dose: '80 mg',
      route: 'Oral',
      frequency: 'At night',
      orderedBy: 'Dr Nathan Harrison',
      createdAt: '2026-11-26T09:32:00.000Z',
    },
    {
      id: 'ord-003',
      patientId: 'pat-001',
      drug: 'Paracetamol',
      dose: '1 g',
      route: 'Oral',
      frequency: 'Four times daily',
      orderedBy: 'Dr Nathan Harrison',
      createdAt: '2026-11-27T08:15:00.000Z',
    },
  ];
}
