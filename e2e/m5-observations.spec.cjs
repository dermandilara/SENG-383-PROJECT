// M5 – Specialist entries (FR-M5-01…04)
const { test, expect } = require('@playwright/test');
const { login, logout, apiToken, bearer } = require('./helpers.cjs');

test('M5 linked specialist adds and edits an entry; parent reads it with the edited marker', async ({ page }) => {
  const note = 'Synthetic M5 observation ' + Date.now();
  await login(page, 'specialist@example.test');
  await page.getByLabel('Observation date').fill('2026-11-20');
  await page.getByRole('textbox', { name: 'Observation note' }).fill(note);
  await page.getByRole('button', { name: 'Add observation' }).click();
  const row = page.getByRole('listitem').filter({ hasText: note });
  await expect(row).toContainText('2026-11-20 — Example Specialist: ' + note);
  await expect(row).not.toContainText('(edited)');

  await row.getByRole('button', { name: 'Edit' }).click();
  await row.getByRole('textbox', { name: 'Edit observation' }).fill(note + ' (updated)');
  await row.getByRole('button', { name: 'Save edit' }).click();
  const edited = page.getByRole('listitem').filter({ hasText: note + ' (updated)' });
  await expect(edited).toContainText('(edited)');

  await logout(page);
  await login(page, 'parent@example.test');
  await expect(page.getByRole('listitem').filter({ hasText: note + ' (updated)' })).toContainText('(edited)');
  await expect(page.getByRole('textbox', { name: 'Observation note' })).toHaveCount(0);
  await expect(page.getByRole('listitem').filter({ hasText: note }).getByRole('button', { name: 'Edit' })).toHaveCount(0);
});

test('M5 child accounts cannot read specialist entries (UI and API)', async ({ page, request }) => {
  await login(page, 'child@example.test');
  await expect(page.getByText('M5 — Specialist observations')).toHaveCount(0);
  const child = await apiToken(request, 'child@example.test');
  expect((await request.get('/api/children/1/observations', bearer(child))).status()).toBe(403);
});
