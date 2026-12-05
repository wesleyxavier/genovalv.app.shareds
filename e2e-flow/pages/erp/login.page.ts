import { expect, type Locator, type Page } from '@playwright/test';
import { expectReactHydrated } from '../../support/hydration';

// Web components genova-*: `#id input` (excecao documentada a getByLabel).
export class ErpLoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page, private readonly baseUrl: string) {
    this.email = page.locator('#login-email input');
    this.password = page.locator('#login-password input');
    this.submit = page.locator('#submit-btn');
  }

  async goto(): Promise<void> {
    await this.page.goto(`${this.baseUrl}/login`);
    await expectReactHydrated(this.page.locator('#submit-btn'));
    await expect(this.email).toBeEditable();
  }

  async login(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
    await expect(this.page).not.toHaveURL(/\/login/, { timeout: 60_000 });
  }
}
