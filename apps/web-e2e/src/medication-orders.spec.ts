import { expect, type Page, test } from '@playwright/test';

async function signInAndOpen(
  page: Page,
  user: string,
  patient: { id: string; name: string },
): Promise<void> {
  await page.goto('/login');
  await page.getByRole('button', { name: `Sign in as ${user}` }).click();
  await expect(page).toHaveURL(/\/patients$/);
  await page.goto(`/patients/${patient.id}`);
  await expect(page.getByRole('heading', { name: patient.name })).toBeVisible();
}

/**
 * The API keeps orders while it runs, so each test orders a drug with a name
 * of its own, and counts only that.
 */
function uniqueDrug(label: string): string {
  return `${label} ${Date.now()}`;
}

async function fillInOrder(page: Page, drug: string): Promise<void> {
  const form = page.getByRole('form', { name: 'Place an order' });
  await form.getByLabel('Drug').fill(drug);
  await form.getByLabel('Dose').fill('4 mg');
  await form.getByLabel('Route').fill('Oral');
  await form.getByLabel('Frequency').fill('Twice daily');
}

const ordersTable = (page: Page) =>
  page.getByRole('table', { name: 'Medication orders' });

test.describe('Medication orders', () => {
  const aoife = { id: 'pat-005', name: 'Brennan, Aoife' };

  test('a double-clicked order is placed once', async ({ page }) => {
    await signInAndOpen(page, 'Dr Nathan Harrison — doctor', aoife);
    const drug = uniqueDrug('Ondansetron double-click');
    await fillInOrder(page, drug);

    await page.getByRole('button', { name: 'Place order' }).dblclick();

    await expect(page.getByText('Order placed.')).toBeVisible();
    await expect(
      ordersTable(page).locator('tbody tr', { hasText: drug }),
    ).toHaveCount(1);

    // Still once after reloading the page from the API.
    await page.reload();
    await expect(
      ordersTable(page).locator('tbody tr', { hasText: drug }),
    ).toHaveCount(1);
  });

  test('a simulated timeout and retry places the order once', async ({
    page,
  }) => {
    await signInAndOpen(page, 'Dr Nathan Harrison — doctor', aoife);
    const drug = uniqueDrug('Ondansetron retry');
    await fillInOrder(page, drug);

    await page
      .getByRole('button', { name: 'Simulate timeout and retry' })
      .click();

    // First response, retry response, orders with that ID.
    const results = page.locator('.orders-simulated dd');
    await expect(results.nth(2)).toHaveText('1');
    const [first, retry] = await results.allTextContents();
    expect(first).toMatch(/^ord-/);
    expect(retry).toBe(first);
    await expect(
      ordersTable(page).locator('tbody tr', { hasText: drug }),
    ).toHaveCount(1);
  });

  test('the order shows in the patient’s access history', async ({ page }) => {
    await signInAndOpen(page, 'Dr Nathan Harrison — doctor', aoife);
    await fillInOrder(page, uniqueDrug('Ondansetron audited'));
    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page.getByText('Order placed.')).toBeVisible();

    await page.getByText('Access history', { exact: true }).click();

    await expect(
      page
        .getByRole('table', { name: 'Access history' })
        .locator('tbody tr', { hasText: 'Placed a medication order' })
        .first(),
    ).toContainText('Dr Nathan Harrison');
  });

  test('a nurse sees the orders, but has no order form', async ({ page }) => {
    await signInAndOpen(page, 'Nurse Ariel Porter — nurse', {
      id: 'pat-002',
      name: 'Okonkwo, Daniel',
    });

    // The seeded orders.
    await expect(
      ordersTable(page).locator('tbody tr', { hasText: 'Bisoprolol' }),
    ).toHaveCount(1);
    await expect(
      ordersTable(page).locator('tbody tr', { hasText: 'Atorvastatin' }),
    ).toHaveCount(1);
    await expect(
      page.getByRole('form', { name: 'Place an order' }),
    ).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Place order' })).toHaveCount(
      0,
    );
  });
});
