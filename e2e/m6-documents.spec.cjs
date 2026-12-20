// M6 – Documents (FR-M6-01…04)
const { test, expect } = require('@playwright/test');
const { login, logout, apiToken, bearer } = require('./helpers.cjs');

// A tiny synthetic PNG (valid signature, 1×1 pixel). Not a real child document.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

test('M6 parent uploads an image; list shows metadata; view and download work; linked specialist sees it', async ({ page, context }) => {
  const name = 'synthetic-chart-' + Date.now() + '.png';
  await login(page, 'parent@example.test');
  await page.getByLabel('Choose document').setInputFiles({ name, mimeType: 'image/png', buffer: PNG });
  await page.getByRole('button', { name: 'Upload document' }).click();
  const row = page.getByRole('listitem').filter({ hasText: name });
  await expect(row).toContainText(name + ' — image/png — Example Parent — ');
  await expect(row).toContainText(/— \d{4}-\d{2}-\d{2}/);

  const popupPromise = context.waitForEvent('page');
  await row.getByRole('button', { name: 'View' }).click();
  const popup = await popupPromise;
  expect(popup.url()).toMatch(/^blob:/);
  await popup.close();

  const downloadPromise = page.waitForEvent('download');
  await row.getByRole('button', { name: 'Download' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^synthetic-document-\d+\.png$/);

  await logout(page);
  await login(page, 'specialist@example.test');
  await expect(page.getByRole('listitem').filter({ hasText: name })).toContainText('Example Parent');
});

test('M6 rejects a file whose content does not match its type', async ({ page }) => {
  await login(page, 'parent@example.test');
  await page.getByLabel('Choose document').setInputFiles({ name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf') });
  await page.getByRole('button', { name: 'Upload document' }).click();
  await expect(page.getByRole('alert')).toHaveText('Only valid PDF, PNG, JPEG and GIF files supported.');
});

test('M6 child and unlinked specialist cannot access document files or metadata', async ({ page, request }) => {
  await login(page, 'child@example.test');
  await expect(page.getByText('M6 — Documents')).toHaveCount(0);
  const parent = await apiToken(request, 'parent@example.test');
  const docs = await (await request.get('/api/children/1/documents', bearer(parent))).json();
  expect(docs.length).toBeGreaterThan(0);
  for (const email of ['child@example.test', 'unlinked@example.test']) {
    const token = await apiToken(request, email);
    expect((await request.get('/api/children/1/documents', bearer(token))).status()).toBe(403);
    expect((await request.get('/api/documents/' + docs[0].id + '/download', bearer(token))).status()).toBe(403);
  }
});
