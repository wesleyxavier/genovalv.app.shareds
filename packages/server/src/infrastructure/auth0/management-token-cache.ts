import type { IssuedManagementToken } from './request-management-token';

const RENEWAL_MARGIN_MS = 300_000;

export type ManagementTokenResult =
  | { ok: true; token: string }
  | { ok: false; status: number; errorBody: string };

/** In-memory, per-instance cache. The token is never persisted nor logged. */
export class ManagementTokenCache {
  private cached?: { token: string; expiresAt: number };
  private pending?: Promise<ManagementTokenResult>;

  constructor(private readonly issue: () => Promise<IssuedManagementToken>) {}

  async get(): Promise<ManagementTokenResult> {
    if (this.cached && this.cached.expiresAt - Date.now() >= RENEWAL_MARGIN_MS) {
      return { ok: true, token: this.cached.token };
    }
    this.pending ??= this.refresh().finally(() => { this.pending = undefined; });
    return this.pending;
  }

  private async refresh(): Promise<ManagementTokenResult> {
    this.cached = undefined;
    const requestedAt = Date.now();
    const issued = await this.issue();
    if (!issued.ok) return issued;
    this.store(issued.token, issued.expiresInSeconds, requestedAt);
    return { ok: true, token: issued.token };
  }

  private store(token: unknown, expiresInSeconds: unknown, requestedAt: number): void {
    if (typeof token !== 'string' || !token) return;
    if (typeof expiresInSeconds !== 'number' || !Number.isFinite(expiresInSeconds) || expiresInSeconds <= 0) return;
    this.cached = { token, expiresAt: requestedAt + expiresInSeconds * 1000 };
  }
}
