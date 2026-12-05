import { expect, type Locator, type Page } from '@playwright/test';

/** Casca do Admin (header). O menu do usuario e um web component: dispara o evento que o AdminShell trata. */
export class AdminShell {
  readonly header: Locator;

  constructor(private readonly page: Page) {
    this.header = page.locator('#admin-app-header');
  }

  private async selectUserMenu(id: 'profile' | 'logout'): Promise<void> {
    await expect(this.header).toBeVisible();
    await this.header.evaluate((el, itemId) => {
      el.dispatchEvent(new CustomEvent('genova-user-menu-select', { detail: { id: itemId }, bubbles: true }));
    }, id);
  }

  async openProfile(): Promise<void> {
    await this.selectUserMenu('profile');
    await expect(this.page).toHaveURL(/\/profile/);
  }

  async logout(): Promise<void> {
    await this.selectUserMenu('logout');
    await expect(this.page).toHaveURL(/login|logout/);
  }
}
