import type { MedicationOrder } from '@org/models';
import { InMemoryOrdersRepository } from './orders-repository';
import { seedOrders } from './seed-orders';

function order(id: string, patientId = 'pat-001'): MedicationOrder {
  return {
    id,
    patientId,
    drug: 'Paracetamol',
    dose: '1 g',
    route: 'Oral',
    frequency: 'Four times daily',
    orderedBy: 'Dr Nathan Harrison',
    createdAt: '2026-11-28T09:00:00.000Z',
  };
}

describe('InMemoryOrdersRepository', () => {
  it("lists a patient's orders, newest first", async () => {
    const repo = new InMemoryOrdersRepository([order('ord-1')]);
    await repo.add(order('ord-2', 'pat-002'));
    await repo.add(order('ord-3'));

    const ids = (await repo.listByPatient('pat-001')).map((o) => o.id);

    expect(ids).toEqual(['ord-3', 'ord-1']);
    expect(await repo.listByPatient('pat-999')).toEqual([]);
  });

  it('keeps copies, so changing an order afterwards changes nothing stored', async () => {
    const repo = new InMemoryOrdersRepository();
    const added = order('ord-1');
    await repo.add(added);

    added.dose = '2 g';
    const [read] = await repo.listByPatient('pat-001');
    read.dose = '3 g';

    expect(await repo.listByPatient('pat-001')).toEqual([order('ord-1')]);
  });
});

describe('seedOrders', () => {
  it('has unique ids and is oldest first', () => {
    const orders = seedOrders();
    const times = orders.map((o) => o.createdAt);

    expect(new Set(orders.map((o) => o.id)).size).toBe(orders.length);
    expect(times).toEqual([...times].sort());
  });
});
