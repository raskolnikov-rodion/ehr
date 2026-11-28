import { expect, test } from '@playwright/test';

test.describe('App shell', () => {
  test('loads the empty EHR page', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('EHR');
    await expect(
      page.getByRole('heading', { level: 1, name: 'EHR' }),
    ).toBeVisible();
    await expect(page.getByRole('main')).toBeAttached();
  });

  test('reaches the API health endpoint through the dev proxy', async ({
    request,
  }) => {
    const res = await request.get('/api/health');

    expect(res.ok()).toBe(true);
    expect(await res.json()).toEqual({ status: 'ok' });
  });
});
