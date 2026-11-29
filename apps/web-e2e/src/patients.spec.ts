import { expect, test } from '@playwright/test';

test.describe('Patient list', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page
      .getByRole('button', { name: 'Sign in as Dr Nathan Harrison — doctor' })
      .click();
  });

  test('lands on the list after sign-in, and search filters it', async ({
    page,
  }) => {
    await expect(page).toHaveURL(/\/patients$/);
    const rows = page.getByRole('table').locator('tbody tr');
    await expect(rows).toHaveCount(20);

    const search = page.getByLabel('Search by name or NHS number');
    await search.fill('ashworth');
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText('Ashworth, Margaret');

    await search.fill('999 000 0042');
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Fairweather, Thomas');

    await search.fill('no such patient');
    await expect(page.getByRole('table')).toHaveCount(0);
    await expect(page.getByRole('status')).toHaveText(
      'No patients match “no such patient”.',
    );

    await search.fill('');
    await expect(rows).toHaveCount(20);
  });

  test('clicking a row opens that patient', async ({ page }) => {
    // Click the row away from the name link: the whole row is clickable.
    await page
      .getByRole('row')
      .filter({ hasText: '999 000 0026' })
      .click({ position: { x: 5, y: 5 } });

    await expect(page).toHaveURL(/\/patients\/pat-002$/);
  });
});
