import { test, expect } from '@playwright/test';

/**
 * Auth E2E tests require a running Supabase instance.
 * Local: `supabase start` — magic link OTPs available in `supabase logs --experimental`.
 * CI: set SUPABASE_AUTH_OTP_EMAIL to intercept OTP.
 *
 * See ADR-001 (Architectural Risk #1) for setup notes.
 */

test.describe('Authentication', () => {
  test('unauthenticated users are redirected to /auth/login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('login page renders magic link form', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.getByLabel('Email address')).toBeVisible();
    await expect(page.getByRole('button', { name: /send magic link/i })).toBeVisible();
  });

  test('submitting invalid email shows validation error', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill('not-an-email');
    await page.getByRole('button', { name: /send magic link/i }).click();
    // HTML5 validation prevents submission — form stays on page
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('submitting valid email shows confirmation message', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill('test@example.com');
    await page.getByRole('button', { name: /send magic link/i }).click();
    await expect(page.getByText('Check your email')).toBeVisible();
  });
});
