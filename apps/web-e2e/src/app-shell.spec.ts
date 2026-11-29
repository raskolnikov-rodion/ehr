import { expect, type Locator, type Page, test } from '@playwright/test';

async function signIn(page: Page): Promise<void> {
  await page.goto('/login');
  await page
    .getByRole('button', { name: 'Sign in as Dr Nathan Harrison — doctor' })
    .click();
  await expect(page).toHaveURL(/\/patients$/);
}

async function box(locator: Locator) {
  const bounds = await locator.boundingBox();
  if (!bounds) throw new Error('Not laid out');
  return bounds;
}

test.describe('App shell', () => {
  test('loads the EHR shell', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('EHR');
    // TC-5: the brand is in the banner; each page owns its h1.
    await expect(page.getByRole('banner')).toContainText('EHR');
    await expect(page.getByRole('main')).toBeAttached();
  });

  test('reaches the API health endpoint through the dev proxy', async ({
    request,
  }) => {
    const res = await request.get('/api/health');

    expect(res.ok()).toBe(true);
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  test('keeps the chosen theme after a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await signIn(page);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.getByRole('button', { name: 'Switch to light theme' }),
    ).toBeVisible();
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('shows Log out as the tab bar’s third tab', async ({ page }) => {
      await signIn(page);

      const tabBar = page.getByRole('navigation', { name: 'Main' });
      const logOut = page.getByRole('button', { name: 'Log out' });
      await expect(logOut).toHaveCount(1);
      await expect(logOut).toBeVisible();

      // Inside the tab bar, after the Lab results tab.
      const bar = await box(tabBar);
      const labs = await box(tabBar.getByRole('link', { name: 'Lab results' }));
      const button = await box(logOut);
      expect(button.y).toBeGreaterThanOrEqual(bar.y);
      expect(button.y + button.height).toBeLessThanOrEqual(bar.y + bar.height);
      expect(button.x).toBeGreaterThanOrEqual(labs.x + labs.width);
      expect(button.x + button.width).toBeLessThanOrEqual(bar.x + bar.width);

      // No theme control on mobile (PLAN D7).
      await expect(
        page.getByRole('button', { name: /^Switch to .* theme$/ }),
      ).toBeHidden();

      await logOut.click();
      await expect(page).toHaveURL(/\/login$/);
    });

    // The shell's own bars. Whether a page's content fits is that page's job.
    test('fits the app bar and tab bar into 320px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await signIn(page);
      // Measure once the page has loaded, so its content can't race the check.
      await expect(page.getByRole('table').locator('tbody tr')).toHaveCount(20);

      for (const bar of [
        page.getByRole('banner'),
        page.getByRole('navigation', { name: 'Main' }),
      ]) {
        const fits = await bar.evaluate(
          (el) =>
            el.getBoundingClientRect().right <=
              document.documentElement.clientWidth &&
            el.scrollWidth <= el.clientWidth,
        );
        expect(fits).toBe(true);
      }
    });
  });
});
