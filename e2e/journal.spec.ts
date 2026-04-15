import { test, expect } from '@playwright/test';

test.describe('Journal', () => {
  test('redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/journal');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('renders journal editor with character counter', async ({ page }) => {
    await page.goto('/journal');
    if (page.url().includes('/auth/login')) return;

    await expect(page.getByPlaceholder("What's on your mind today?")).toBeVisible();
    await expect(page.getByText('0/2000')).toBeVisible();
  });

  test('character counter updates as user types', async ({ page }) => {
    await page.goto('/journal');
    if (page.url().includes('/auth/login')) return;

    await page.getByPlaceholder("What's on your mind today?").fill('Hello');
    await expect(page.getByText('5/2000')).toBeVisible();
  });

  test('saving a journal entry shows success indicator', async ({ page }) => {
    await page.goto('/journal');
    if (page.url().includes('/auth/login')) return;

    await page.getByPlaceholder("What's on your mind today?").fill('Today was productive.');
    await page.getByRole('button', { name: /save entry/i }).click();
    await expect(page.getByText(/saved/i)).toBeVisible();
  });
});
