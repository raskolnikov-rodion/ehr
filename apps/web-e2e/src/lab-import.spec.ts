import { expect, type Page, test } from '@playwright/test';

async function importExample(page: Page, lab: string): Promise<void> {
  await page.getByLabel(lab).check();
  await page.getByRole('button', { name: 'Use example file' }).click();
  await page.getByRole('button', { name: 'Import' }).click();
  await expect(page.getByRole('status')).toHaveText('Import finished.');
}

test.describe('Lab result import', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page
      .getByRole('button', { name: 'Sign in as Dr Nathan Harrison — doctor' })
      .click();
    await expect(page).toHaveURL(/\/patients$/);
    // TC-17: the nav link is now "Lab results".
    await page.getByRole('link', { name: 'Lab results' }).click();
    await expect(page).toHaveURL(/\/labs\/import$/);
  });

  // The API keeps results while it runs, so an earlier run may already have
  // imported the example. Importing it again always gives the same summary.
  for (const { lab, results, rejected, patient, observations } of [
    // TC-16: the segments are labelled "Lab A" and "Lab B".
    {
      lab: 'Lab A',
      // 8 accepted and 1 duplicate the first time.
      results: 9,
      rejected: 6,
      patient: { id: 'pat-007', name: 'Whitcombe, Eleanor' },
      // Glucose was 142 mg/dL in the file.
      observations: ['7.9 mmol/L', '58 mmol/mol', '5.1 mmol/L'],
    },
    {
      lab: 'Lab B',
      // 7 accepted and 1 duplicate the first time.
      results: 8,
      rejected: 6,
      patient: { id: 'pat-014', name: 'Nwachukwu, Grace' },
      observations: ['11.2 mmol/L', '71 mmol/mol'],
    },
  ]) {
    test(`imports the ${lab} example, skipping it all the second time`, async ({
      page,
    }) => {
      await importExample(page, lab);
      await importExample(page, lab);

      // Accepted, duplicates, rejected.
      // TC-19: the results region is named by its "Import finished" heading.
      const summary = page.getByRole('region', { name: 'Import finished' });
      await expect(summary.getByRole('definition')).toHaveText([
        '0',
        String(results),
        String(rejected),
      ]);
      await expect(
        page.getByRole('table', { name: /Rejected rows/ }).locator('tbody tr'),
      ).toHaveCount(rejected);

      await page.goto(`/patients/${patient.id}`);
      await expect(
        page.getByRole('heading', { name: patient.name }),
      ).toBeVisible();
      const table = page.getByRole('table', { name: 'Observations' });
      for (const observation of observations) {
        // Once only, however many times the file has been imported.
        await expect(table.getByText(observation)).toHaveCount(1);
      }

      // The import that added them is in the patient's access history.
      await page.getByText('Access history', { exact: true }).click();
      await expect(
        page
          .getByRole('list', { name: 'Access history' })
          .getByRole('listitem')
          .filter({ hasText: 'Imported lab results' })
          .first(),
      ).toContainText('Dr Nathan Harrison');
    });
  }
});
