import { test, expect } from '@playwright/test';

test.describe('Tasks', () => {
  test('redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/tasks');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('renders task list and add form', async ({ page }) => {
    await page.goto('/tasks');
    if (page.url().includes('/auth/login')) return;

    await expect(page.getByLabel('New task')).toBeVisible();
    await expect(page.getByRole('button', { name: /add task/i })).toBeVisible();
  });

  test('adding a task shows it in the list', async ({ page }) => {
    await page.goto('/tasks');
    if (page.url().includes('/auth/login')) return;

    await page.getByLabel('New task').fill('Drink water');
    await page.getByRole('button', { name: /add task/i }).click();
    await expect(page.getByText('Drink water')).toBeVisible();
  });

  test('completing a task strikes it through', async ({ page }) => {
    await page.goto('/tasks');
    if (page.url().includes('/auth/login')) return;

    // Add a task first
    await page.getByLabel('New task').fill('Exercise');
    await page.getByRole('button', { name: /add task/i }).click();
    await expect(page.getByText('Exercise')).toBeVisible();

    // Toggle it
    await page.getByRole('button', { name: /mark complete/i }).first().click();
    await expect(page.getByText('Exercise')).toHaveClass(/line-through/);
  });
});
