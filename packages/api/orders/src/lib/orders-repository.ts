import type { MedicationOrder } from '@org/models';

/**
 * Asynchronous, as a database would be, so callers are written for a store
 * that can be slow or fail.
 */
export interface OrdersRepository {
  /** A patient's orders, newest first. */
  listByPatient(patientId: string): Promise<MedicationOrder[]>;
  add(order: MedicationOrder): Promise<void>;
}

export class InMemoryOrdersRepository implements OrdersRepository {
  /** Oldest first, in the order they were added. */
  private readonly orders: MedicationOrder[];

  constructor(orders: readonly MedicationOrder[] = []) {
    this.orders = orders.map((order) => ({ ...order }));
  }

  async listByPatient(patientId: string): Promise<MedicationOrder[]> {
    // The order they were added in is time order, and it breaks ties between
    // orders placed in the same millisecond, so reverse it rather than sort.
    return this.orders
      .filter((order) => order.patientId === patientId)
      .map((order) => ({ ...order }))
      .reverse();
  }

  async add(order: MedicationOrder): Promise<void> {
    // Copy in and copy out, so no caller holds a reference to a stored order.
    this.orders.push({ ...order });
  }
}
