import { expect, type Page } from '@playwright/test';

// Admin usa #admin-*; ERP front usa #login-* / #submit-btn (web components genova-*: `input` interno).
const FORMS = {
  admin: { email: '#admin-email input', password: '#admin-password input', submit: '#admin-submit-btn' },
  erp: { email: '#login-email input', password: '#login-password input', submit: '#submit-btn' },
} as const;

export async function login(page: Page, baseUrl: string, app: keyof typeof FORMS, email: string, password: string): Promise<void> {
  const f = FORMS[app];
  await page.goto(`${baseUrl}/login`);
  await page.waitForLoadState('networkidle');
  await page.locator(f.email).fill(email);
  await page.locator(f.password).fill(password);
  await page.locator(f.submit).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 60_000 });
}

// Dispara o evento do menu do usuario do header (genova-app-header), tratado pelo AdminShell.
export async function userMenuSelect(page: Page, id: 'profile' | 'logout'): Promise<void> {
  await page.locator('#admin-app-header').evaluate((el, itemId) => {
    el.dispatchEvent(new CustomEvent('genova-user-menu-select', { detail: { id: itemId }, bubbles: true }));
  }, id);
}

export async function logout(page: Page): Promise<void> {
  await userMenuSelect(page, 'logout');
  await expect(page).toHaveURL(/login|logout/);
}

// Confirmacao de e-mail simulada (A1): o Auth0 real redireciona a pagina de confirmacao; no teste, qualquer
// pagina serve. A tela /auth/verify-email exige token real (so "Link invalido" sem ele), entao o helper
// apenas visita a pagina e garante que ela renderiza e que o app continua navegavel (nao e erro 5xx).
export async function confirmEmailSimulated(page: Page, baseUrl: string): Promise<void> {
  const res = await page.goto(`${baseUrl}/auth/verify-email?simulated=1`);
  expect(res?.status() ?? 0).toBeLessThan(500);
  await expect(page.locator('main, body').first()).toBeVisible();
}
