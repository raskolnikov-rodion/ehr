import { TestBed } from '@angular/core/testing';
import type { Observation } from '@org/models';
import { axe } from 'vitest-axe';
import { ObservationsPanel } from './observations-panel';

const heartRate: Observation = {
  id: 'obs-2',
  patientId: 'pat-001',
  code: '8867-4',
  display: 'Heart rate',
  value: 72,
  unit: 'beats/min',
  effectiveAt: '2026-11-27T12:00:00.000Z',
  source: 'seed',
};
const temperature: Observation = {
  ...heartRate,
  id: 'obs-1',
  code: '8310-5',
  display: 'Body temperature',
  value: 36.8,
  unit: '°C',
  effectiveAt: '2026-11-26T09:30:00.000Z',
};

describe('ObservationsPanel', () => {
  function render(observations: Observation[]): HTMLElement {
    const fixture = TestBed.createComponent(ObservationsPanel);
    fixture.componentRef.setInput('observations', observations);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('shows each observation, in the order given', () => {
    const rows = render([heartRate, temperature]).querySelectorAll('tbody tr');
    const cells = [...rows].map((row) =>
      [...row.querySelectorAll('td')].map((td) => td.textContent?.trim()),
    );

    expect(cells).toEqual([
      ['27 Nov 2026, 12:00', 'Heart rate', '72 beats/min'],
      ['26 Nov 2026, 09:30', 'Body temperature', '36.8 °C'],
    ]);
  });

  it('shows when the first of them, the newest, was taken', () => {
    const time = render([heartRate, temperature]).querySelector('time');

    expect(time?.textContent).toBe('27 Nov 2026, 12:00');
    expect(time?.getAttribute('datetime')).toBe('2026-11-27T12:00:00.000Z');
  });

  it('says when there are none, with no table or time', () => {
    const element = render([]);

    expect(element.textContent).toContain('No observations recorded.');
    expect(element.querySelector('table')).toBeNull();
    expect(element.querySelector('time')).toBeNull();
  });

  it('names the region and table by the heading', () => {
    const element = render([heartRate]);
    const named = [...element.querySelectorAll('section, table')].map((el) =>
      el.getAttribute('aria-labelledby'),
    );

    const id = element.querySelector('h2')?.id;
    expect(named).toEqual([id, id]);
  });

  it('has no accessibility violations', async () => {
    expect(await axe(render([heartRate, temperature]))).toHaveNoViolations();
    expect(await axe(render([]))).toHaveNoViolations();
  });
});
