import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectAccessibleInBothThemes } from '../../testing/axe';
import { Icon } from '../icon/icon';
import { Button, type ButtonVariant } from './button';
import { IconButton } from './icon-button';

@Component({
  imports: [Button, IconButton, Icon],
  template: `
    <button type="button" [ehrButton]="variant()" class="variant">
      Import
    </button>
    <button type="button" ehrButton size="sm" class="bare">Refresh</button>
    <a href="/labs" ehrButton="secondary" class="link">Use example file</a>
    <button
      type="button"
      ehrButton="primary"
      [attr.aria-disabled]="busy()"
      class="busy"
    >
      Place order
    </button>
    <button type="button" ehrButton="primary" disabled class="disabled">
      Sign in
    </button>
    <button
      type="button"
      ehrIconButton
      label="Switch to dark theme"
      tone="chrome"
    >
      <ehr-icon name="moon" [size]="18" />
    </button>
  `,
})
class Host {
  readonly variant = signal<ButtonVariant>('primary');
  readonly busy = signal<'true' | null>(null);
}

describe('Button', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const get = (selector: string) =>
      element.querySelector(selector) as HTMLElement;
    return { fixture, element, get };
  }

  it('styles native buttons and links with the chosen variant and size', () => {
    const { fixture, get } = render();

    expect(get('.variant').classList).toContain('ehr-btn');
    expect(get('.variant').dataset['variant']).toBe('primary');
    expect(get('.variant').dataset['size']).toBe('md');
    expect(get('.link').tagName).toBe('A');
    expect(get('.link').dataset['variant']).toBe('secondary');

    fixture.componentInstance.variant.set('secondary');
    fixture.detectChanges();

    expect(get('.variant').dataset['variant']).toBe('secondary');
  });

  it('is tertiary when no variant is given', () => {
    const { get } = render();

    expect(get('.bare').dataset['variant']).toBe('tertiary');
    expect(get('.bare').dataset['size']).toBe('sm');
  });

  it('keeps a busy button focusable: busy is aria-disabled, not disabled', () => {
    const { fixture, get } = render();
    fixture.componentInstance.busy.set('true');
    fixture.detectChanges();
    const busy = get('.busy') as HTMLButtonElement;
    busy.focus();

    expect(busy.disabled).toBe(false);
    expect(busy.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(busy);
  });

  it('leaves the native disabled attribute alone', () => {
    const { get } = render();

    expect((get('.disabled') as HTMLButtonElement).disabled).toBe(true);
  });

  describe('icon button', () => {
    it('is named by its label and styled for its tone', () => {
      const { get } = render();
      const button = get('.ehr-icon-btn');

      expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
      expect(button.dataset['tone']).toBe('chrome');
      expect(
        button.querySelector('ehr-icon')?.getAttribute('aria-hidden'),
      ).toBe('true');
    });
  });

  it('has no accessibility violations, idle, busy or disabled', async () => {
    const { fixture, element } = render();
    await expectAccessibleInBothThemes(element);

    fixture.componentInstance.busy.set('true');
    fixture.detectChanges();
    await expectAccessibleInBothThemes(element);
  });
});
