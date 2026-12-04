import { expect, type Page } from '@playwright/test';
import { ADMIN, SETUP, SETUP_COMPANY } from './data';

// "Cadastro do admin" = wizard /setup do Admin (nao existe tela de signup publica).
// Web components genova-*: seletores por id + `input` interno (getByLabel nao funciona).
export async function registerAdmin(page: Page): Promise<void> {
  await page.goto('/setup');
  await page.waitForLoadState('networkidle'); // aguarda hidratacao Angular antes de preencher
  await page.locator('#comp-cnpj input').fill(SETUP_COMPANY.cnpj);
  await page.locator('#comp-legal input').fill(SETUP_COMPANY.legalName);
  await page.locator('#comp-trade input').fill(SETUP_COMPANY.tradeName);
  await page.locator('#comp-email input').fill(ADMIN.email);
  await page.locator('#setup-next-user-btn').click();
  await page.locator('#app-id input').fill(SETUP.id);
  await page.locator('#app-secret input').fill(SETUP.secret);
  await page.locator('#admin-name input').fill(ADMIN.name);
  await page.locator('#admin-cpf input').fill(ADMIN.cpf);
  await page.locator('#admin-password input').fill(ADMIN.password);
  await page.locator('#admin-password-confirm input').fill(ADMIN.password);
  await page.locator('#setup-submit-btn').click();
  await expect(page).toHaveURL(/\/login/, { timeout: 60_000 });
}
