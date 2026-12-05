import type { Page } from '@playwright/test';
import { firstId } from './helpers';

/**
 * Cliente das APIs internas do Admin/ERP. Roda `fetch` no browser: reaproveita a sessao (cookies) e resolve
 * `*.localhost`, que o Node nao resolve (so o Chrome). A pagina precisa estar na origem do app alvo.
 */
export class ApiClient {
  constructor(private readonly page: Page) {}

  private json(url: string): Promise<unknown> {
    return this.page.evaluate((u) => fetch(u).then((r) => r.json()), url);
  }

  async firstPlanId(): Promise<string> {
    return firstId(await this.json('/api/admin/plans'));
  }

  async firstSegmentId(): Promise<string> {
    return firstId(await this.json('/api/admin/segments'));
  }

  authMeStatus(): Promise<number> {
    return this.page.evaluate(() => fetch('/api/auth/me').then((r) => r.status));
  }

  logout(): Promise<number> {
    return this.page.evaluate(() => fetch('/api/auth/logout', { method: 'POST' }).then((r) => r.status));
  }
}
