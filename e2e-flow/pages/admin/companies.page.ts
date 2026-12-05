import { expect, type Page } from '@playwright/test';

export class CompaniesPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/companies');
  }

  async expectListed(legalName: string): Promise<void> {
    await expect(this.page.getByText(legalName).first()).toBeVisible();
  }

  async expectNotListed(legalName: string): Promise<void> {
    await expect(this.page.getByText(legalName)).toHaveCount(0);
  }
}
