import { expect, test } from '@playwright/test';

test.describe('Patient details', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page
      .getByRole('button', { name: 'Sign in as Dr Nathan Harrison — doctor' })
      .click();
  });

  test('search for a patient, open them and see their vitals', async ({
    page,
  }) => {
    await expect(page).toHaveURL(/\/patients$/);
    await page.getByLabel('Search by name or NHS number').fill('fairweather');
    const rows = page.getByRole('table').locator('tbody tr');
    await expect(rows).toHaveCount(1);

    await rows.first().getByRole('link').click();

    await expect(page).toHaveURL(/\/patients\/pat-004$/);
    await expect(
      page.getByRole('heading', { name: 'Fairweather, Thomas' }),
    ).toBeVisible();
    await expect(page.getByText('999 000 0042')).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Allergies' }).getByRole('listitem'),
    ).toHaveText(['Aspirin']);

    const vitals = page
      .getByRole('table', { name: 'Observations' })
      .locator('tbody tr');
    await expect(vitals).toHaveCount(6);
    for (const vital of [
      'Heart rate',
      'Systolic blood pressure',
      'Diastolic blood pressure',
      'Body temperature',
    ]) {
      await expect(vitals.filter({ hasText: vital }).first()).toBeVisible();
    }

    await page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Patients' })
      .click();
    await expect(page).toHaveURL(/\/patients$/);
  });

  test('shows a not-found message for an unknown patient', async ({ page }) => {
    await expect(page).toHaveURL(/\/patients$/);
    await page.goto('/patients/no-such-patient');

    await expect(
      page.getByRole('heading', { name: 'Patient not found' }),
    ).toBeVisible();
  });
});
