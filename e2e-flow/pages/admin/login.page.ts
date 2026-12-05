import { expect, type Locator, type Page } from '@playwright/test';
import { expectAngularHydrated } from '../../support/hydration';

// Web components genova-*: `#id input` (excecao documentada a getByLabel).
export class AdminLoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.email = page.locator('#admin-email input');
    this.password = page.locator('#admin-password input');
    this.submit = page.locator('#admin-submit-btn');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
    await expectAngularHydrated(this.page);
    await expect(this.email).toBeEditable();
  }

  async login(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
    await expect(this.page).not.toHaveURL(/\/login/, { timeout: 60_000 });
  }
}
