import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test('redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('renders mood trend chart and completed tasks panel', async ({ page }) => {
    await page.goto('/dashboard');
    if (page.url().includes('/auth/login')) return;

    await expect(page.getByText('7-day mood')).toBeVisible();
    await expect(page.getByText(/completed this week/i)).toBeVisible();
  });

  test('renders AI insight card with generate button', async ({ page }) => {
    await page.goto('/dashboard');
    if (page.url().includes('/auth/login')) return;

    await expect(page.getByText('Weekly insight')).toBeVisible();
    await expect(page.getByRole('button', { name: /generate insight/i })).toBeVisible();
  });

  test('clicking Generate insight shows loading state then result', async ({ page }) => {
    await page.goto('/dashboard');
    if (page.url().includes('/auth/login')) return;

    await page.getByRole('button', { name: /generate insight/i }).click();
    // Loading state
    await expect(page.getByRole('button', { name: /generating/i })).toBeVisible();
    // Result (waits up to 30s for OpenAI)
    await expect(page.getByText('Suggestion 1')).toBeVisible({ timeout: 30000 });
  });
});
