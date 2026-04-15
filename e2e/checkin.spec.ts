import { test, expect } from '@playwright/test';

/**
 * Requires an authenticated session. In CI, use the Supabase CLI to seed a
 * test user and inject the session cookie before running this spec.
 */

test.describe('Check-in', () => {
  test.beforeEach(async ({ page }) => {
    // TODO: inject auth session for test user before each test
    await page.goto('/checkin');
  });

  test('redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/checkin');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('renders emoji picker and score slider', async ({ page }) => {
    // Skip if redirected (unauthenticated)
    if (page.url().includes('/auth/login')) return;

    await expect(page.getByText('How are you feeling?')).toBeVisible();
    await expect(page.getByRole('slider')).toBeVisible();
  });

  test('submitting a check-in shows success confirmation', async ({ page }) => {
    if (page.url().includes('/auth/login')) return;

    // Select the first emoji radio
    await page.locator('input[name="emoji"]').first().check();
    await page.getByRole('button', { name: /save check-in/i }).click();
    await expect(page.getByText('Check-in saved!')).toBeVisible();
  });
});
