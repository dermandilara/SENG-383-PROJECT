// M3 – Weekly schedule (FR-M3-01…03)
const { test, expect } = require('@playwright/test');
const { login, logout, selectWeek, SEEDED_WEEK } = require('./helpers.cjs');

test('M3 seven-day view; linked specialist creates an event the child can see but not edit', async ({ page }) => {
  await login(page, 'specialist@example.test');
  await selectWeek(page, SEEDED_WEEK);
  const grid = page.getByLabel('Seven day weekly schedule');
  await expect(grid.locator('.week-day')).toHaveCount(7);
  await expect(grid.locator('.week-day h4').first()).toContainText('Mon');
  await expect(grid.locator('.week-day h4').last()).toContainText('Sun');
  await expect(grid.getByText('Demo: Speech and reading session')).toBeVisible();

  const title = 'Synthetic specialist workshop ' + Date.now();
  await page.getByRole('textbox', { name: 'Event title' }).fill(title);
  await page.getByLabel('Event start').fill('2026-11-19T10:00');
  await page.getByLabel('Event end').fill('2026-11-19T11:00');
  await page.getByRole('button', { name: 'Add event' }).click();
  await expect(grid.getByText(title)).toBeVisible();

  await page.getByRole('button', { name: 'Next week' }).click();
  await expect(page.getByLabel('Week beginning')).toHaveValue('2026-11-23');
  await expect(grid.getByText(title)).toHaveCount(0);

  await logout(page);
  await login(page, 'child@example.test');
  await selectWeek(page, SEEDED_WEEK);
  await expect(page.getByLabel('Seven day weekly schedule').getByText(title)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Event title' })).toHaveCount(0);
});
