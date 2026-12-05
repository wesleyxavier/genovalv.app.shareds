import { expect, type Page } from '@playwright/test';
import type { ApiClient } from '../../support/api-client';

/** Front ERP (destino do master; o dashboard ainda nao existe). */
export class ErpHomePage {
  constructor(
    private readonly page: Page,
    private readonly api: ApiClient,
    private readonly baseUrl: string,
  ) {}

  async goto(): Promise<void> {
    await this.page.goto(this.baseUrl);
  }

  async expectSessionActive(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/login/);
    expect(await this.api.authMeStatus()).toBe(200);
  }

  async logout(): Promise<void> {
    await this.api.logout();
    expect(await this.api.authMeStatus()).toBe(401);
  }
}
