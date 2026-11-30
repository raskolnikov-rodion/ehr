import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { AuditAction, AuditEvent, Role } from '@org/models';
import { ICONS } from '@org/ui';
import { axe } from 'vitest-axe';
import { AccessHistory, type AccessHistoryState } from './access-history';

function event(id: string, action: AuditAction, role: Role): AuditEvent {
  return {
    id,
    at: '2026-11-28T10:15:30.000Z',
    userId: 'user-1',
    userName: role === 'nurse' ? 'Nurse Ariel Porter' : 'Dr Nathan Harrison',
    role,
    action,
    resourceType: 'Patient',
    patientId: 'pat-001',
  };
}

const loaded = (events: AuditEvent[]): AccessHistoryState => ({
  status: 'loaded',
  events,
  updatedAt: new Date('2026-11-28T10:20:05.000Z'),
});

describe('AccessHistory', () => {
  let fixture: ComponentFixture<AccessHistory>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(AccessHistory);
    element = fixture.nativeElement;
  });

  function show(history: AccessHistoryState): void {
    fixture.componentRef.setInput('history', history);
    fixture.detectChanges();
  }

  const text = (selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const refreshButton = () => element.querySelector('button');
  const items = () => [...element.querySelectorAll('.patient-history > li')];

  it('starts closed, with nothing to refresh', () => {
    show({ status: 'idle' });

    expect(element.querySelector('details')?.open).toBe(false);
    expect(text('summary')).toBe('Access history');
    expect(refreshButton()).toBeNull();
    expect(text('.ehr-disclosure-body')).toBe('');
  });

  it('reports being opened and closed', () => {
    show({ status: 'idle' });
    const toggled = vi.fn();
    fixture.componentInstance.toggled.subscribe(toggled);
    const details = element.querySelector('details') as HTMLDetailsElement;

    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    expect(toggled).toHaveBeenLastCalledWith(true);

    details.open = false;
    details.dispatchEvent(new Event('toggle'));
    expect(toggled).toHaveBeenLastCalledWith(false);
  });

  it('announces loading, and marks Refresh disabled but keeps it focusable', () => {
    show({ status: 'loading' });

    expect(text('[role="status"]')).toBe('Loading access history…');
    expect(refreshButton()?.getAttribute('aria-disabled')).toBe('true');
    expect(refreshButton()?.disabled).toBe(false);
    expect(text('.patient-history-toolbar p')).toBeUndefined();
  });

  it('shows an error, and lets the user refresh', () => {
    show({ status: 'error' });

    expect(text('[role="alert"]')).toContain(
      'Could not load the access history.',
    );
    expect(refreshButton()?.hasAttribute('aria-disabled')).toBe(false);
    expect(element.querySelector('.patient-history')).toBeNull();
  });

  it('reports a refresh', () => {
    show(loaded([]));
    const refresh = vi.fn();
    fixture.componentInstance.refresh.subscribe(refresh);

    refreshButton()?.click();

    expect(refresh).toHaveBeenCalledOnce();
  });

  it('shows when it was updated', () => {
    show(loaded([]));

    expect(text('.patient-history-toolbar p')).toBe('Last updated at 10:20:05');
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('says when no one has accessed the record', () => {
    show(loaded([]));

    expect(text('.patient-history-empty')).toBe(
      'No one has accessed this record yet.',
    );
    expect(items()).toEqual([]);
  });

  it('shows who did what and when, in the order given', () => {
    show(
      loaded([
        event('e2', 'view-patient', 'nurse'),
        event('e1', 'create-order', 'doctor'),
      ]),
    );

    expect(
      items().map((item) => item.textContent?.replace(/\s+/g, ' ').trim()),
    ).toEqual([
      expect.stringMatching(
        /^Nurse Ariel Porter Viewed the record ?Nurse ?28 Nov 2026, 10:15:30$/,
      ),
      expect.stringMatching(
        /^Dr Nathan Harrison Placed a medication order ?Doctor ?28 Nov 2026, 10:15:30$/,
      ),
    ]);
    expect(element.querySelector('.patient-history-empty')).toBeNull();
  });

  it('colours the chip by role', () => {
    show(
      loaded([
        event('e2', 'view-patient', 'nurse'),
        event('e1', 'view-patient', 'doctor'),
      ]),
    );
    const chips = [...element.querySelectorAll<HTMLElement>('ehr-chip')];

    expect(chips.map((chip) => chip.dataset['tone'])).toEqual(['teal', 'blue']);
  });

  it.each([
    ['view-list', 'eye'],
    ['view-patient', 'eye'],
    ['import-labs', 'flask'],
    ['create-order', 'clipboard-list'],
  ] as const)('shows %s with the %s icon', (action, icon) => {
    show(loaded([event('e1', action, 'doctor')]));

    expect(items()[0].querySelector('path')?.getAttribute('d')).toBe(
      ICONS[icon].paths[0],
    );
  });

  it.each<[string, AccessHistoryState]>([
    ['idle', { status: 'idle' }],
    ['loading', { status: 'loading' }],
    ['showing an error', { status: 'error' }],
    ['empty', loaded([])],
    ['loaded', loaded([event('e1', 'view-patient', 'nurse')])],
  ])('has no accessibility violations when %s', async (_, history) => {
    show(history);
    (element.querySelector('details') as HTMLDetailsElement).open = true;

    expect(await axe(element)).toHaveNoViolations();
  });
});
