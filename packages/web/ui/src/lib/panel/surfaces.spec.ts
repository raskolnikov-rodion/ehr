import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { AllergyAlert } from '../allergy-alert/allergy-alert';
import { Button } from '../button/button';
import { Chip } from '../chip/chip';
import { Disclosure } from '../disclosure/disclosure';
import { Icon } from '../icon/icon';
import { ICONS } from '../icon/icons';
import {
  FieldError,
  InlineMessage,
  type MessageTone,
} from '../message/message';
import { TimelineItem } from '../timeline/timeline-item';
import { Panel, SectionHeading } from './panel';

@Component({
  imports: [
    AllergyAlert,
    Button,
    Chip,
    Disclosure,
    FieldError,
    Icon,
    InlineMessage,
    Panel,
    SectionHeading,
    TimelineItem,
  ],
  template: `
    <section ehrPanel class="observations" aria-labelledby="obs-heading">
      <div ehrSectionHeading>
        <h2 id="obs-heading">Observations</h2>
        <p class="ehr-section-meta">Last taken 12 Nov 2026, 09:30</p>
      </div>
      <p role="alert" [ehrMessage]="tone()">
        Could not load patients. Please try again.
      </p>
      <label for="drug">Drug</label>
      <input id="drug" aria-invalid="true" aria-describedby="drug-error" />
      <p id="drug-error" ehrFieldError>Enter a drug.</p>
    </section>

    <div ehrPanel flush class="profile">
      <section
        class="patient-allergies"
        aria-labelledby="allergies-heading"
        ehrAllergyAlert
        [tone]="allergies().length ? 'alert' : 'neutral'"
      >
        <h2 id="allergies-heading">Allergies</h2>
        @if (allergies().length) {
          <ul>
            @for (allergy of allergies(); track allergy) {
              <li>{{ allergy }}</li>
            }
          </ul>
        } @else {
          <p>No known allergies</p>
        }
      </section>
    </div>

    <details ehrDisclosure (toggle)="toggles = toggles + 1">
      <summary>
        <ehr-icon
          class="ehr-disclosure-chevron"
          name="chevron-right"
          [size]="18"
        />
        <h2>Access history</h2>
      </summary>
      <div class="ehr-disclosure-body">
        <div class="ehr-disclosure-toolbar">
          <p>Last updated at 10:15:02</p>
          <button type="button" ehrButton size="sm">Refresh</button>
        </div>
        <ol aria-label="Access history">
          <li ehrTimelineItem icon="eye">
            <p><strong>Ariel Park</strong> viewed the record</p>
            <p class="ehr-timeline-meta">
              <ehr-chip tone="teal" size="sm">nurse</ehr-chip>
              <time datetime="2026-11-12T10:15:02Z">12 Nov 2026, 10:15:02</time>
            </p>
          </li>
        </ol>
      </div>
    </details>
  `,
})
class Host {
  readonly tone = signal<MessageTone>('error');
  readonly allergies = signal(['Penicillin', 'Latex']);
  toggles = 0;
}

describe('Panel, section heading, messages, disclosure, timeline and allergy alert', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const get = <T extends Element = HTMLElement>(selector: string) =>
      element.querySelector(selector) as T;
    return { fixture, element, get };
  }

  describe('panel', () => {
    it('keeps the element it styles, and its semantics', () => {
      const { get } = render();
      const panel = get('.observations');

      expect(panel.tagName).toBe('SECTION');
      expect(panel.classList).toContain('ehr-panel');
      expect(panel.classList).not.toContain('ehr-panel-flush');
      expect(panel.getAttribute('aria-labelledby')).toBe('obs-heading');
    });

    it('can drop its padding', () => {
      const { get } = render();

      expect(get('.profile').classList).toContain('ehr-panel-flush');
    });

    it('lays out a section heading', () => {
      const { get } = render();

      expect(get('[ehrSectionHeading]').classList).toContain(
        'ehr-section-heading',
      );
    });
  });

  describe('inline message', () => {
    it('keeps the role and the exact text', () => {
      const { get } = render();
      const alert = get('[role="alert"]');

      expect(alert.textContent?.trim()).toBe(
        'Could not load patients. Please try again.',
      );
      expect(alert.dataset['tone']).toBe('error');
    });

    it('shows an icon for errors and successes only', () => {
      const { fixture, get } = render();
      const drawn = () =>
        Array.from(get('[role="alert"] ehr-icon').querySelectorAll('path')).map(
          (path) => path.getAttribute('d'),
        );

      expect(drawn()).toEqual(ICONS['alert-triangle'].paths);

      fixture.componentInstance.tone.set('success');
      fixture.detectChanges();
      expect(drawn()).toEqual(ICONS.check.paths);

      fixture.componentInstance.tone.set('info');
      fixture.detectChanges();
      expect(get('[role="alert"] ehr-icon')).toBeNull();
    });

    it('shows a field error with the id the input points at', () => {
      const { get } = render();
      const error = get('#drug-error');

      expect(error.textContent?.trim()).toBe('Enter a drug.');
      expect(error.classList).toContain('ehr-field-error');
      expect(error.querySelector('ehr-icon')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
    });
  });

  describe('disclosure panel', () => {
    it('stays a native <details>, collapsed, with only the title as summary text', () => {
      const { get } = render();
      const details = get<HTMLDetailsElement>('details');

      expect(details.classList).toContain('ehr-disclosure');
      expect(details.open).toBe(false);
      expect(get('summary').textContent?.trim()).toBe('Access history');
    });

    it('still opens from its summary and fires toggle', async () => {
      const { fixture, get } = render();
      const details = get<HTMLDetailsElement>('details');

      get('summary').click();
      // jsdom fires `toggle` asynchronously, as browsers do.
      await new Promise((resolve) => setTimeout(resolve));

      expect(details.open).toBe(true);
      expect(fixture.componentInstance.toggles).toBe(1);
    });
  });

  describe('timeline item', () => {
    it('stays a list item, with an aria-hidden icon and the content', () => {
      const { get } = render();
      const item = get('li[ehrTimelineItem]');

      expect(item.classList).toContain('ehr-timeline-item');
      expect(
        item
          .querySelector('.ehr-timeline-dot ehr-icon')
          ?.getAttribute('aria-hidden'),
      ).toBe('true');
      expect(item.textContent).toContain('Ariel Park viewed the record');
      expect(item.textContent).toContain('nurse');
      expect(item.textContent).toContain('12 Nov 2026, 10:15:02');
    });
  });

  describe('allergy alert', () => {
    it('stays the Allergies region, listing each allergy', () => {
      const { get, element } = render();
      const region = get('.patient-allergies');

      expect(region.tagName).toBe('SECTION');
      expect(region.getAttribute('role')).toBeNull();
      expect(region.dataset['tone']).toBe('alert');
      expect(region.querySelector('ehr-icon')).not.toBeNull();
      expect(
        Array.from(element.querySelectorAll('.patient-allergies li')).map(
          (li) => li.textContent,
        ),
      ).toEqual(['Penicillin', 'Latex']);
    });

    it('stays visible, in neutral colours and without the warning icon, when there are none', () => {
      const { fixture, get } = render();
      fixture.componentInstance.allergies.set([]);
      fixture.detectChanges();
      const region = get('.patient-allergies');

      expect(region.dataset['tone']).toBe('neutral');
      expect(region.querySelector('ehr-icon')).toBeNull();
      expect(region.querySelector('p')?.textContent).toBe('No known allergies');
    });
  });

  it('has no accessibility violations, collapsed or open', async () => {
    const { element, get } = render();
    await expectAccessibleInBothThemes(element);

    get<HTMLDetailsElement>('details').open = true;
    await expectAccessibleInBothThemes(element);
  });
});
