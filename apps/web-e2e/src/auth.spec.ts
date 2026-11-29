import { expect, test } from '@playwright/test';

test.describe('Fake login', () => {
  test('redirects signed-out users to /login', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/login$/);
    // TC-6: the sign-in page's heading.
    await expect(
      page.getByRole('heading', { name: "Who's signing in?" }),
    ).toBeVisible();
  });

  for (const { label, name, role } of [
    {
      label: 'Sign in as Dr Nathan Harrison — doctor',
      name: 'Dr Nathan Harrison',
      role: 'doctor',
    },
    {
      label: 'Sign in as Nurse Ariel Porter — nurse',
      name: 'Nurse Ariel Porter',
      role: 'nurse',
    },
  ]) {
    test(`signs in as the ${role}, survives a refresh, and logs out`, async ({
      page,
    }) => {
      await page.goto('/login');
      await page.getByRole('button', { name: label }).click();

      const header = page.getByRole('banner');
      await expect(page).not.toHaveURL(/\/login$/);
      await expect(header).toContainText(name);
      await expect(header).toContainText(role);

      await page.reload();
      await expect(page).not.toHaveURL(/\/login$/);
      await expect(header).toContainText(name);

      await page.getByRole('button', { name: 'Log out' }).click();
      await expect(page).toHaveURL(/\/login$/);
      await expect(header).not.toContainText(name);

      await page.goto('/');
      await expect(page).toHaveURL(/\/login$/);
    });
  }
});
