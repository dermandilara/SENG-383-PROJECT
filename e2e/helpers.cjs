// Shared helpers for the M1–M8 Playwright specs. All accounts and records are synthetic seed data.
const { expect } = require('@playwright/test');

const PASSWORD = 'DemoPass123!';
const SEEDED_WEEK = '2026-11-16'; // Week with seeded demo event, tasks and observation.

async function login(page, email) {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Account role:')).toBeVisible();
}

async function logout(page) {
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByRole('heading', { name: 'Login (M1)' })).toBeVisible();
}

async function selectWeek(page, monday) {
  await page.getByLabel('Week beginning').fill(monday);
  await expect(page.getByLabel('Week beginning')).toHaveValue(monday);
}

// Direct API session for authorization checks that the UI intentionally hides.
async function apiToken(request, email) {
  const response = await request.post('/api/auth/login', { data: { email, password: PASSWORD } });
  expect(response.status()).toBe(200);
  return (await response.json()).token;
}
function bearer(token) { return { headers: { Authorization: 'Bearer ' + token } }; }

// A Monday far from the seeded data, different on every run, so counts are not mixed with earlier runs.
function uniqueMonday(salt = 0) {
  const base = Date.UTC(2031, 0, 6); // a Monday
  const weeks = (Math.floor(Date.now() / 1000) + salt * 7919) % 2500;
  return new Date(base + weeks * 7 * 86400000).toISOString().slice(0, 10);
}
function addDays(day, n) {
  const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function assignTask(page, { title, area, dueDate, description = 'Synthetic E2E task' }) {
  await page.getByRole('textbox', { name: 'Task title', exact: true }).fill(title);
  await page.getByRole('textbox', { name: 'Task description' }).fill(description);
  await page.getByRole('textbox', { name: 'Development area' }).fill(area);
  await page.getByLabel('Task due date').fill(dueDate);
  await page.getByRole('button', { name: 'Assign task' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: title })).toBeVisible();
}

module.exports = { PASSWORD, SEEDED_WEEK, login, logout, selectWeek, apiToken, bearer, uniqueMonday, addDays, assignTask };
