import { expect, type Page } from '@playwright/test';

/** Tela publica `/auth/verify-email?h=<hash>&u=<ticket>` (link do e-mail de verificacao). */
export class VerifyEmailPage {
  constructor(private readonly page: Page) {}

  /** Abre o link do e-mail e valida o desfecho de sucesso: BFF confirma (200) e o app segue para /login. */
  async openLinkAndExpectConfirmed(link: string): Promise<void> {
    const confirmed = this.page.waitForResponse((r) => new URL(r.url()).pathname === '/api/auth/verify-email' && r.request().method() === 'POST');
    await this.page.goto(link);
    expect((await confirmed).status()).toBe(200);
    await expect(this.page).toHaveURL(/\/login/);
    await expect(this.page.getByTestId('error-msg')).toHaveCount(0);
  }
}
