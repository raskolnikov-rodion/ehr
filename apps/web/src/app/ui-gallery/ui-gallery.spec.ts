import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { UiGallery } from './ui-gallery';

describe('UiGallery', () => {
  function render() {
    const fixture = TestBed.createComponent(UiGallery);
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('shows every icon', () => {
    const { element } = render();

    expect(element.querySelectorAll('.gallery-icons ehr-icon')).toHaveLength(
      20,
    );
  });

  it('switches the theme', () => {
    const { fixture, element } = render();
    const before = document.documentElement.getAttribute('data-theme');

    (element.querySelector('.gallery-title button') as HTMLElement).click();
    fixture.detectChanges();

    expect(document.documentElement.getAttribute('data-theme')).not.toBe(
      before,
    );
  });

  it('makes the buttons busy, keeping them enabled', () => {
    const { fixture, element } = render();
    const [, busyToggle] = element.querySelectorAll<HTMLButtonElement>(
      '.gallery-title button',
    );

    busyToggle.click();
    fixture.detectChanges();
    const importButton = element.querySelector<HTMLButtonElement>(
      '[data-variant="primary"]',
    );

    expect(importButton?.getAttribute('aria-disabled')).toBe('true');
    expect(importButton?.disabled).toBe(false);
  });

  it('has no accessibility violations in either theme', async () => {
    const { element } = render();

    for (const theme of ['light', 'dark']) {
      document.documentElement.setAttribute('data-theme', theme);
      expect(await axe(element)).toHaveNoViolations();
    }
  });
});
