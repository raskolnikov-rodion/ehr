import { expect, type Page, test } from '@playwright/test';

// No other test opens this patient, so its newest history rows are ours.
const PATIENT_URL = '/patients/pat-010';

async function openAccessHistoryAs(page: Page, user: string): Promise<void> {
  await page.goto('/login');
  await page.getByRole('button', { name: `Sign in as ${user}` }).click();
  await expect(page).toHaveURL(/\/patients$/);
  await page.goto(PATIENT_URL);
  await page.getByText('Access history', { exact: true }).click();
}

test('the access history shows a visit by the doctor, then by the nurse', async ({
  page,
}) => {
  await openAccessHistoryAs(page, 'Dr Nathan Harrison — doctor');
  await expect(
    page.getByRole('list', { name: 'Access history' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Log out' }).click();

  await openAccessHistoryAs(page, 'Nurse Ariel Porter — nurse');

  const rows = page
    .getByRole('list', { name: 'Access history' })
    .getByRole('listitem');
  // The API keeps the log while it runs, so earlier runs may have added rows.
  await expect(rows.nth(1)).toBeVisible();
  await expect(rows.nth(0)).toContainText('Nurse Ariel Porter');
  await expect(rows.nth(0)).toContainText('Nurse');
  await expect(rows.nth(0)).toContainText('Viewed the record');
  await expect(rows.nth(1)).toContainText('Dr Nathan Harrison');
  await expect(rows.nth(1)).toContainText('Doctor');
  await expect(rows.nth(1)).toContainText('Viewed the record');
});
