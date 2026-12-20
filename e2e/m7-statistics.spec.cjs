// M7 – Weekly statistics (FR-M7-01…03)
const { test, expect } = require('@playwright/test');
const { login, logout, selectWeek, assignTask, uniqueMonday, addDays, apiToken, bearer } = require('./helpers.cjs');

test('M7 shows overall and per-area completion for the selected week', async ({ page }) => {
  const monday = uniqueMonday(7);
  const stamp = Date.now();
  const tasks = [
    { title: 'M7 reading ' + stamp, area: 'Language', dueDate: addDays(monday, 1) },
    { title: 'M7 writing ' + stamp, area: 'Language', dueDate: addDays(monday, 3) },
    { title: 'M7 drawing ' + stamp, area: 'Motor Skills', dueDate: addDays(monday, 6) },
    { title: 'M7 next week ' + stamp, area: 'Language', dueDate: addDays(monday, 7) }
  ];
  await login(page, 'parent@example.test');
  for (const task of tasks) await assignTask(page, task);

  await logout(page);
  await login(page, 'child@example.test');
  await expect(page.getByText('M7 — Weekly statistics')).toHaveCount(0);
  for (const title of [tasks[0].title, tasks[3].title]) {
    const row = page.getByRole('listitem').filter({ hasText: title });
    await row.getByRole('button', { name: 'Mark done' }).click();
    await expect(row).toContainText('Done');
  }

  await logout(page);
  await login(page, 'parent@example.test');
  await selectWeek(page, monday);
  await expect(page.getByText('Selected week (task due dates): ' + monday)).toBeVisible();
  await expect(page.getByText('1/3 tasks done — 33.33%')).toBeVisible();
  await expect(page.getByText('Language: 1/2 — 50%')).toBeVisible();
  await expect(page.getByText('Motor Skills: 0/1 — 0%')).toBeVisible();

  await page.getByRole('button', { name: 'Next week' }).click();
  await expect(page.getByText('1/1 tasks done — 100%')).toBeVisible();
  await selectWeek(page, uniqueMonday(13));
  await expect(page.getByText('No tasks due this week.')).toBeVisible();
});

test('M7 statistics are only available to users allowed to see the child', async ({ request }) => {
  for (const email of ['child@example.test', 'unlinked@example.test']) {
    const token = await apiToken(request, email);
    expect((await request.get('/api/children/1/statistics?week=2026-11-16', bearer(token))).status()).toBe(403);
  }
});
