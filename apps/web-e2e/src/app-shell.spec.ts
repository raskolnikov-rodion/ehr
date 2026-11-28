import { test, expect } from '@playwright/test';

test.describe('App shell', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders the header title', async ({ page }) => {
    await expect(page.locator('.app-header h1')).toBeVisible();
  });

  test('renders the main content area', async ({ page }) => {
    await expect(page.locator('main.app-main')).toBeAttached();
  });

  test('renders the footer', async ({ page }) => {
    await expect(page.locator('footer.app-footer')).toBeVisible();
  });
});
