import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { Avatar } from '../avatar/avatar';
import { FlaggedPipe } from '../flagged/flagged';
import { Panel } from '../panel/panel';
import { Table } from './table';

@Component({
  imports: [Avatar, FlaggedPipe, Panel, RouterLink, Table],
  template: `
    <section ehrPanel aria-labelledby="patients-heading">
      <h2 id="patients-heading">Patients</h2>
      <div class="ehr-table-scroll">
        <table ehrTable [cards]="cards()" class="patients">
          <thead>
            <tr>
              <th scope="col">Patient</th>
              <th scope="col">NHS number</th>
              <th scope="col" class="ehr-align-end">Age</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <ehr-avatar initials="AM" />
                <a class="ehr-row-link" routerLink="/patients/pat-001">
                  Ashworth, Margaret
                </a>
              </td>
              <td class="ehr-num">999 000 0018</td>
              <td class="ehr-num ehr-align-end">85</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <table ehrTable class="rejected" aria-label="Rejected rows">
      <thead>
        <tr>
          <th scope="col">Row</th>
          <th scope="col">Reason</th>
        </tr>
      </thead>
      <tbody>
        @for (row of rejected; track row.row) {
          <tr>
            <td>
              <span class="ehr-row-number">{{ row.row }}</span>
            </td>
            <td>
              @for (part of row.reason | flagged; track $index) {
                @if (part.flagged) {
                  <mark class="flagged">{{ part.text }}</mark>
                } @else {
                  <span>{{ part.text }}</span>
                }
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
class Host {
  readonly cards = signal(true);
  readonly rejected = [
    { row: 3, reason: 'Unknown test code "CRP"' },
    { row: 7, reason: 'Value "haemolysed" is not a number' },
    { row: 9, reason: 'Expected 8 columns, found 5' },
  ];
}

describe('Table', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const get = (selector: string) =>
      element.querySelector(selector) as HTMLElement;
    return { fixture, element, get };
  }

  it('styles a native table, and can show its rows as cards on mobile', () => {
    const { fixture, get } = render();
    const table = get('.patients');

    expect(table.tagName).toBe('TABLE');
    expect(table.classList).toContain('ehr-table');
    expect(table.classList).toContain('ehr-table-cards');

    fixture.componentInstance.cards.set(false);
    fixture.detectChanges();

    expect(table.classList).not.toContain('ehr-table-cards');
    expect(get('.rejected').classList).not.toContain('ehr-table-cards');
  });

  it('keeps the header row in the DOM for card rows', () => {
    const { element } = render();

    expect(
      Array.from(element.querySelectorAll('.patients th')).map((th) =>
        th.textContent?.trim(),
      ),
    ).toEqual(['Patient', 'NHS number', 'Age']);
  });

  it('keeps one real link per row, so the whole row is a link', () => {
    const { element } = render();
    const links = element.querySelectorAll('.patients tbody a');

    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('/patients/pat-001');
    expect(links[0].textContent?.trim()).toBe('Ashworth, Margaret');
  });

  it('flags quoted values without their quotes, and leaves other reasons alone', () => {
    const { element } = render();
    const reasons = Array.from(
      element.querySelectorAll('.rejected tbody tr'),
    ).map((tr) => tr.querySelectorAll('td')[1]);

    expect(reasons.map((td) => td.textContent?.trim())).toEqual([
      'Unknown test code CRP',
      'Value haemolysed is not a number',
      'Expected 8 columns, found 5',
    ]);
    expect(
      reasons.map(
        (td) => td.querySelector('mark.flagged')?.textContent ?? null,
      ),
    ).toEqual(['CRP', 'haemolysed', null]);
  });

  it('has no accessibility violations, as rows or as cards', async () => {
    const { fixture, element } = render();
    await expectAccessibleInBothThemes(element);

    fixture.componentInstance.cards.set(false);
    fixture.detectChanges();
    await expectAccessibleInBothThemes(element);
  });
});
