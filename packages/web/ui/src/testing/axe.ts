import { expect } from 'vitest';
import { axe } from 'vitest-axe';

/**
 * Runs axe with the page in each theme. jsdom can't compute colours, so this
 * catches structure and naming problems only; contrast is checked in a real
 * browser (PLAN T5).
 */
export async function expectAccessibleInBothThemes(
  element: Element,
): Promise<void> {
  const root = document.documentElement;
  const previous = root.getAttribute('data-theme');
  try {
    for (const theme of ['light', 'dark']) {
      root.setAttribute('data-theme', theme);
      expect(await axe(element)).toHaveNoViolations();
    }
  } finally {
    if (previous === null) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', previous);
  }
}
