// M2 – Linking specialists (FR-M2-01…05, critical flow 2)
const { test, expect } = require('@playwright/test');
const { login, apiToken, bearer } = require('./helpers.cjs');

test('M2 parent links a specialist, access opens, unlink after confirmation revokes it (critical flow 2)', async ({ page, request }) => {
  const parent = await apiToken(request, 'parent@example.test');
  const unlinked = await apiToken(request, 'unlinked@example.test');
  const unlinkedId = (await (await request.get('/api/auth/me', bearer(unlinked))).json()).id;
  // Start clean even if an earlier interrupted run left the link in place.
  await request.delete('/api/children/1/specialists/' + unlinkedId, bearer(parent));
  expect((await request.get('/api/children/1/tasks', bearer(unlinked))).status()).toBe(403);

  await login(page, 'parent@example.test');
  await page.getByRole('textbox', { name: 'Specialist email' }).fill('unlinked@example.test');
  await page.getByLabel('Specialist type').selectOption('psychologist');
  await page.getByRole('button', { name: 'Link specialist' }).click();
  const row = page.getByRole('listitem').filter({ hasText: 'Other Specialist (psychologist)' });
  await expect(row).toBeVisible();
  expect((await request.get('/api/children/1/tasks', bearer(unlinked))).status()).toBe(200);

  let dialogText = '';
  page.once('dialog', dialog => { dialogText = dialog.message(); dialog.accept(); });
  await row.getByRole('button', { name: 'Unlink' }).click();
  await expect(page.getByText('Other Specialist')).toHaveCount(0);
  expect(dialogText).toBe('Remove this specialist?');
  expect((await request.get('/api/children/1/tasks', bearer(unlinked))).status()).toBe(403);
});

test('M2 linking an unregistered email shows an error', async ({ page }) => {
  await login(page, 'parent@example.test');
  await page.getByRole('textbox', { name: 'Specialist email' }).fill('nobody-' + Date.now() + '@example.test');
  await page.getByRole('button', { name: 'Link specialist' }).click();
  await expect(page.getByRole('alert')).toHaveText('Registered specialist not found.');
});
