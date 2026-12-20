// M4 – Tasks (FR-M4-01…05, critical flow 3)
const { test, expect } = require('@playwright/test');
const { login, logout, assignTask, apiToken, bearer } = require('./helpers.cjs');

test('M4 parent assigns, child marks done, assigner sees Done (critical flow 3)', async ({ page }) => {
  const title = 'Synthetic M4 task ' + Date.now();
  await login(page, 'parent@example.test');
  await assignTask(page, { title, area: 'Learning', dueDate: '2026-11-25' });
  await expect(page.getByRole('listitem').filter({ hasText: title })).toContainText('Learning, due 2026-11-25 — To do');

  await logout(page);
  await login(page, 'child@example.test');
  const row = page.getByRole('listitem').filter({ hasText: title });
  await row.getByRole('button', { name: 'Mark done' }).click();
  await expect(row).toContainText('Done');
  await expect(row.getByRole('button', { name: 'Mark done' })).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'Task title', exact: true })).toHaveCount(0);

  await logout(page);
  await login(page, 'parent@example.test');
  await expect(page.getByRole('listitem').filter({ hasText: title })).toContainText('— Done');
});

test('M4 API rejects task changes outside the user\'s permissions', async ({ request }) => {
  const parent = await apiToken(request, 'parent@example.test');
  const unlinked = await apiToken(request, 'unlinked@example.test');
  const task = { title: 'Unauthorized task', description: '', area: 'Learning', dueDate: '2026-11-25' };
  expect((await request.post('/api/children/1/tasks', { ...bearer(unlinked), data: task })).status()).toBe(403);
  const created = await request.post('/api/children/1/tasks', { ...bearer(parent), data: { ...task, title: 'Parent cannot complete ' + Date.now() } });
  expect(created.status()).toBe(201);
  expect((await request.patch('/api/tasks/' + (await created.json()).id + '/done', bearer(parent))).status()).toBe(403);
});
