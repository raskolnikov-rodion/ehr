import type { AuditEvent, User } from '@org/models';
import { createAuditEvent } from './audit-event';
import { InMemoryAuditRepository } from './audit-repository';

const doctor: User = {
  id: 'dr-nathan',
  name: 'Dr Nathan Harrison',
  role: 'doctor',
};
const nurse: User = {
  id: 'nurse-ariel',
  name: 'Nurse Ariel Porter',
  role: 'nurse',
};

function viewPatient(user: User, patientId: string): AuditEvent {
  return createAuditEvent(user, {
    action: 'view-patient',
    resourceType: 'Patient',
    resourceId: patientId,
    patientId,
  });
}

describe('InMemoryAuditRepository', () => {
  it('lists events newest first', () => {
    const repo = new InMemoryAuditRepository();
    const first = viewPatient(doctor, 'pat-001');
    const second = viewPatient(nurse, 'pat-001');
    const third = viewPatient(doctor, 'pat-002');

    repo.append(first);
    repo.append(second);
    repo.append(third);

    expect(repo.list({}).map((e) => e.id)).toEqual([
      third.id,
      second.id,
      first.id,
    ]);
  });

  it('filters by patient', () => {
    const repo = new InMemoryAuditRepository();
    const forMargaret = viewPatient(doctor, 'pat-001');
    repo.append(forMargaret);
    repo.append(viewPatient(doctor, 'pat-002'));
    repo.append(
      createAuditEvent(doctor, {
        action: 'view-list',
        resourceType: 'Patient',
      }),
    );

    expect(repo.list({ patientId: 'pat-001' })).toEqual([forMargaret]);
    expect(repo.list({ patientId: 'nobody' })).toEqual([]);
  });

  it('returns copies, so changing a listed event changes nothing stored', () => {
    const repo = new InMemoryAuditRepository();
    const event = viewPatient(doctor, 'pat-001');
    repo.append(event);

    const [listed] = repo.list({});
    listed.userName = 'Someone Else';
    listed.patientId = 'pat-999';

    expect(repo.list({ patientId: 'pat-001' })).toEqual([event]);
  });

  it('stores a copy, so changing an appended event changes nothing stored', () => {
    const repo = new InMemoryAuditRepository();
    const event = viewPatient(doctor, 'pat-001');
    repo.append(event);

    event.action = 'create-order';

    expect(repo.list({})[0].action).toBe('view-patient');
  });

  it('has no way to update or delete events', () => {
    const repo = new InMemoryAuditRepository();
    const methods = Object.getOwnPropertyNames(
      Object.getPrototypeOf(repo),
    ).filter((name) => name !== 'constructor');

    expect(methods.sort()).toEqual(['append', 'list']);
  });
});

describe('createAuditEvent', () => {
  it('records who did what, and when', () => {
    const at = new Date('2026-11-28T09:30:00.000Z');

    const event = createAuditEvent(
      nurse,
      {
        action: 'view-patient',
        resourceType: 'Patient',
        resourceId: 'pat-003',
        patientId: 'pat-003',
      },
      at,
    );

    expect(event).toEqual({
      id: expect.any(String),
      at: '2026-11-28T09:30:00.000Z',
      userId: 'nurse-ariel',
      userName: 'Nurse Ariel Porter',
      role: 'nurse',
      action: 'view-patient',
      resourceType: 'Patient',
      resourceId: 'pat-003',
      patientId: 'pat-003',
    });
  });

  it('gives every event its own id', () => {
    const details = { action: 'view-list', resourceType: 'Patient' } as const;

    expect(createAuditEvent(doctor, details).id).not.toBe(
      createAuditEvent(doctor, details).id,
    );
  });
});
