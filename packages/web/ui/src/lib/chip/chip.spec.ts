import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { Avatar } from '../avatar/avatar';
import { Chip, Count, DemoPill } from './chip';

@Component({
  imports: [Avatar, Chip, Count, DemoPill],
  template: `
    <h2>Medication orders <ehr-count>3</ehr-count></h2>
    <p>
      <ehr-chip>Female</ehr-chip>
      <ehr-chip tone="blue">doctor</ehr-chip>
      <ehr-chip tone="teal" size="sm">nurse</ehr-chip>
      <ehr-chip tone="red">Rejected</ehr-chip>
      <ehr-chip tone="green">Accepted</ehr-chip>
      <ehr-demo-pill>Demo environment</ehr-demo-pill>
    </p>
    <p>
      <ehr-avatar initials="NH" />
      <ehr-avatar initials="AP" [size]="72" tone="teal" />
      <ehr-avatar initials="NH" [size]="32" tone="chrome" />
      Dr Nathan Harrison
    </p>
  `,
})
class Host {}

describe('Chip, Demo pill, Count and Avatar', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const all = (selector: string) =>
      Array.from(element.querySelectorAll<HTMLElement>(selector));
    return { element, all };
  }

  it('shows chips in their tone and size', () => {
    const { all } = render();

    expect(
      all('ehr-chip').map((chip) => [
        chip.textContent,
        chip.dataset['tone'],
        chip.dataset['size'],
      ]),
    ).toEqual([
      ['Female', 'neutral', 'md'],
      ['doctor', 'blue', 'md'],
      ['nurse', 'teal', 'sm'],
      ['Rejected', 'red', 'md'],
      ['Accepted', 'green', 'md'],
    ]);
  });

  it('shows the demo pill’s text', () => {
    const { all } = render();

    expect(all('ehr-demo-pill')[0].textContent).toBe('Demo environment');
  });

  it('hides the count from assistive technology', () => {
    const { all } = render();
    const [count] = all('ehr-count');

    expect(count.textContent).toBe('3');
    expect(count.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows initials, hidden from assistive technology', () => {
    const { all } = render();

    expect(
      all('ehr-avatar').map((avatar) => [
        avatar.textContent,
        avatar.dataset['size'],
        avatar.dataset['tone'],
        avatar.getAttribute('aria-hidden'),
      ]),
    ).toEqual([
      ['NH', '36', 'blue', 'true'],
      ['AP', '72', 'teal', 'true'],
      ['NH', '32', 'chrome', 'true'],
    ]);
  });

  it('has no accessibility violations', async () => {
    const { element } = render();

    await expectAccessibleInBothThemes(element);
  });
});
