import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { IconButton } from '../button/icon-button';
import { Icon } from '../icon/icon';
import { Tooltip } from './tooltip';

@Component({
  imports: [IconButton, Icon, Tooltip],
  template: `
    <button
      type="button"
      ehrIconButton
      label="Switch to dark theme"
      ehrTooltip="Switch to dark theme"
    >
      <ehr-icon name="moon" [size]="18" />
    </button>
  `,
})
class Host {}

describe('Tooltip', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLElement;
    const tip = button.querySelector('.ehr-tooltip') as HTMLElement;
    return { fixture, button, tip };
  }

  it('shows the text, hidden from assistive technology', () => {
    const { button, tip } = render();

    expect(tip.textContent?.trim()).toBe('Switch to dark theme');
    expect(tip.getAttribute('aria-hidden')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
  });

  it('keeps the trigger a native button', () => {
    const { button } = render();

    expect(button.tagName).toBe('BUTTON');
    expect(button.classList).toContain('ehr-icon-btn');
    expect(button.classList).toContain('ehr-has-tooltip');
  });

  it('hides on Escape until the pointer leaves or focus moves on', () => {
    const { fixture, button } = render();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(button.classList).toContain('ehr-tooltip-dismissed');

    button.dispatchEvent(new Event('pointerleave'));
    fixture.detectChanges();
    expect(button.classList).not.toContain('ehr-tooltip-dismissed');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    button.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(button.classList).not.toContain('ehr-tooltip-dismissed');
  });

  it('has no accessibility violations', async () => {
    const { fixture } = render();

    await expectAccessibleInBothThemes(fixture.nativeElement);
  });
});
