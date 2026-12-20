// M1 – Login and roles (FR-M1-01…06, critical flow 1)
const { test, expect } = require('@playwright/test');
const { login, apiToken, bearer } = require('./helpers.cjs');

test('M1 parent logs in and gets the parent view from the stored role', async ({ page }) => {
  await login(page, 'parent@example.test');
  await expect(page.getByText('Welcome, Example Parent')).toBeVisible();
  await expect(page.getByText('Account role: parent')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Role navigation' });
  await expect(nav).toContainText('Linked specialists');
  await expect(page.getByText('M2 — Linked specialists')).toBeVisible();
});

test('M1 child sees only child navigation and no adult modules (critical flow 1)', async ({ page }) => {
  await login(page, 'child@example.test');
  await expect(page.getByText('My schedule and tasks')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Role navigation' })).not.toContainText('Linked specialists');
  for (const heading of ['M2 — Linked specialists', 'M5 — Specialist observations', 'M6 — Documents', 'M7 — Weekly statistics', 'M8 — Role-based AI summary'])
    await expect(page.getByText(heading)).toHaveCount(0);
});

test('M1 wrong password is rejected without opening a session', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Email' }).fill('parent@example.test');
  await page.getByRole('textbox', { name: 'Password' }).fill('not-the-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Wrong email or password.');
  await expect(page.getByText('Account role:')).toHaveCount(0);
});

test('M1 API rejects missing tokens and data outside the account', async ({ request }) => {
  expect((await request.get('/api/children')).status()).toBe(401);
  expect((await request.get('/api/auth/me', { headers: { Authorization: 'Bearer invalid' } })).status()).toBe(401);
  const unlinked = await apiToken(request, 'unlinked@example.test');
  expect((await request.get('/api/children/1', bearer(unlinked))).status()).toBe(403);
});
