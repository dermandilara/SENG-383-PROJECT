const {test,expect}=require('@playwright/test');
async function login(page,email){
  await page.goto('/');
  await page.getByRole('textbox',{name:'Email'}).fill(email);
  await page.getByRole('textbox',{name:'Password'}).fill('DemoPass123!');
  await page.getByRole('button',{name:'Log in'}).click();
  await expect(page.getByText('Account role:')).toBeVisible();
}
test('Critical flow 1 — login and role-specific UI',async({page})=>{
  await login(page,'child@example.test');
  await expect(page.getByText('My schedule and tasks')).toBeVisible();
  await expect(page.getByText('M2 — Linked specialists')).toHaveCount(0);
  await expect(page.getByText('M5 — Specialist observations')).toHaveCount(0);
});
test('Critical flow 2 — link specialist, revoke and verify access',async({page})=>{
  await login(page,'parent@example.test');
  const email=page.getByRole('textbox',{name:'Specialist email'});
  await email.fill('unlinked@example.test');
  await page.getByRole('button',{name:'Link specialist'}).click();
  await expect(page.getByText('Other Specialist')).toBeVisible();
  page.once('dialog',d=>d.accept());
  await page.getByRole('listitem').filter({hasText:'Other Specialist'}).getByRole('button',{name:'Unlink'}).click();
  await expect(page.getByText('Other Specialist')).toHaveCount(0);
});
test('Critical flow 3 — parent assigns and child completes task',async({page})=>{
  const title='W10 E2E sample '+Date.now();
  await login(page,'parent@example.test');
  await page.getByRole('textbox',{name:'Task title',exact:true}).fill(title);
  await page.getByRole('textbox',{name:'Task description'}).fill('Synthetic only');
  await page.getByRole('textbox',{name:'Development area'}).fill('Learning');
  await page.getByLabel('Task due date').fill('2026-11-25');
  await page.getByRole('button',{name:'Assign task'}).click();
  await expect(page.getByText(title)).toBeVisible();
  await page.getByRole('button',{name:'Log out'}).click();
  await login(page,'child@example.test');
  const row=page.getByRole('listitem').filter({hasText:title});
  await row.getByRole('button',{name:'Mark done'}).click();
  await expect(row).toContainText('Done');
});
test('Week 10 specialist observations and sourced summary (mock mode)',async({page})=>{
  await login(page,'specialist@example.test');
  await page.getByLabel('Week beginning').fill('2026-11-23');
  await page.getByRole('textbox',{name:'Observation note'}).fill('Synthetic progress');
  await page.getByLabel('Observation date').fill('2026-11-24');
  await page.getByRole('button',{name:'Add observation'}).click();
  await expect(page.getByText('Synthetic progress')).toBeVisible();
  await page.getByRole('button',{name:'Generate weekly summary'}).click();
  await expect(page.getByText(/AI-generated \(mock mode\)/)).toBeVisible();
  await expect(page.getByText(/Observation 2026-11-24/)).toBeVisible();
});
