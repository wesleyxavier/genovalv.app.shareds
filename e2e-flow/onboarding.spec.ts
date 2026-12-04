import { expect, test } from '@playwright/test';
import { ADMIN, ADMIN_URL, COMPANY, ERP_URL, MASTER, SETUP_COMPANY } from './data';
import { psql } from './db';
import { confirmEmailSimulated, login, logout, userMenuSelect } from './helpers';
import { seedMaster } from './seed-master';
import { registerAdmin } from './setup-admin';

test.describe.configure({ mode: 'serial' });

const firstId = (body: unknown): string => {
  const list = Array.isArray(body) ? body : ((body as Record<string, unknown>)['items'] ?? (body as Record<string, unknown>)['data']);
  return (list as Array<{ id: string }>)[0]!.id;
};

test('onboarding: admin -> empresa -> master no ERP', async ({ page }) => {
  await test.step('1. cadastro do admin (wizard /setup)', () => registerAdmin(page));
  await test.step('2. confirmacao de e-mail simulada (A1)', () => confirmEmailSimulated(page, ADMIN_URL));
  await test.step('3. login admin', () => login(page, ADMIN_URL, 'admin', ADMIN.email, ADMIN.password));

  await test.step('4. Meu perfil e lista de empresas (so a empresa principal do /setup)', async () => {
    await userMenuSelect(page, 'profile');
    await expect(page).toHaveURL(/\/profile/);
    await page.goto('/companies');
    await expect(page.getByText(SETUP_COMPANY.legalName).first()).toBeVisible();
    await expect(page.getByText(COMPANY.legalName)).toHaveCount(0);
  });

  await test.step('5. nova empresa + master: POST /api/admin/companies', async () => {
    // fetch no browser: o Node nao resolve *.localhost (so o Chrome).
    const getJson = (url: string): Promise<unknown> => page.evaluate((u) => fetch(u).then((r) => r.json()), url);
    const plan = firstId(await getJson('/api/admin/plans'));
    const segment = firstId(await getJson('/api/admin/segments'));
    await page.goto('/companies/new');
    await page.getByTestId('company-cnpj').fill(COMPANY.cnpj);
    await page.getByTestId('company-legal-name').fill(COMPANY.legalName);
    await page.getByTestId('company-email').fill(MASTER.email);
    await page.getByTestId('company-plan').fill(plan);
    await page.getByTestId('company-segment').fill(segment);
    await page.getByTestId('btn-next').click();
    await expect(page.getByTestId('step-user')).toBeVisible();
    await page.getByTestId('master-full-name').fill(MASTER.name);
    await page.getByTestId('master-cpf').fill(MASTER.cpf);
    await page.getByTestId('master-password').fill(MASTER.password);
    const created = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/admin/companies' && r.request().method() === 'POST');
    await page.getByTestId('btn-submit').click();
    expect((await created).status()).toBeLessThan(300);
    expect(psql(`select count(*) from admin.companies where cnpj = '${COMPANY.cnpj}'`)).toBe('1');
  });

  await test.step('5b. fixture: provisioning do master (gap G7, ver seed-master.ts)', () => {
    seedMaster(COMPANY.cnpj, COMPANY.legalName);
  });

  await test.step('6. logout admin', () => logout(page));
  await test.step('7. login master', () => login(page, ERP_URL, 'erp', MASTER.email, MASTER.password));
  const meStatus = (): Promise<number> => page.evaluate(() => fetch('/api/auth/me').then((r) => r.status));
  await test.step('8. ERP frontend acessivel com sessao do master', async () => {
    await page.goto(ERP_URL);
    await expect(page).not.toHaveURL(/\/login/);
    expect(await meStatus()).toBe(200);
  });
  await test.step('9. logout master', async () => {
    await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST' }));
    expect(await meStatus()).toBe(401);
  });
});
