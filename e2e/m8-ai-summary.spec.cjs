// M8 – Role-based AI summary (FR-M8-01…07). CI always uses AI_MODE=mock; no live provider is called.
const { test, expect } = require('@playwright/test');
const { login, logout, selectWeek, SEEDED_WEEK, apiToken, bearer } = require('./helpers.cjs');

test('M8 parent summary is AI-labelled, links its source records and accepts feedback', async ({ page }) => {
  await login(page, 'parent@example.test');
  await selectWeek(page, SEEDED_WEEK);
  await page.getByRole('button', { name: 'Generate weekly summary' }).click();
  await expect(page.getByText('AI-generated (mock mode)')).toBeVisible();
  await expect(page.getByText(/^Parent overview: 2026-11-16\..*not a diagnosis\.$/)).toBeVisible();
  await expect(page.getByText('not medical advice or a diagnosis')).toBeVisible();

  const source = page.getByRole('link', { name: /event #\d+: Demo: Speech and reading session/ });
  await expect(source).toBeVisible();
  await expect(page.getByRole('link', { name: /task #\d+: Demo: Practice reading/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /observation #\d+: Observation 2026-11-18/ })).toBeVisible();
  await source.click();
  await expect(page).toHaveURL(/#source-event-\d+$/);

  await page.getByRole('button', { name: 'Helpful' }).click();
  await expect(page.getByRole('status')).toHaveText('Feedback saved: helpful');
});

test('M8 specialist gets the specialist prompt; child cannot request summaries', async ({ page, request }) => {
  await login(page, 'specialist@example.test');
  await selectWeek(page, SEEDED_WEEK);
  await page.getByRole('button', { name: 'Generate weekly summary' }).click();
  await expect(page.getByText(/^Specialist overview: 2026-11-16\./)).toBeVisible();
  await page.getByRole('button', { name: 'Incorrect' }).click();
  await expect(page.getByRole('status')).toHaveText('Feedback saved: incorrect');

  await logout(page);
  await login(page, 'child@example.test');
  await expect(page.getByRole('button', { name: 'Generate weekly summary' })).toHaveCount(0);
  const child = await apiToken(request, 'child@example.test');
  expect((await request.post('/api/children/1/summary', { ...bearer(child), data: { week: SEEDED_WEEK } })).status()).toBe(403);
});
