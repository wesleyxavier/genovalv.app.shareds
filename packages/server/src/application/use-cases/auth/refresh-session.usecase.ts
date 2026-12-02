import type { TokenSet } from '@genovalv/core';

export type RefreshSessionOutcome =
  | { ok: true; tokenSet: TokenSet }
  | { ok: false; reason: 'expired' | 'invalid_grant' | 'network_error' };

export type RefreshTokenFn = (refreshToken: string) => Promise<TokenSet | null>;

const EXPIRY_THRESHOLD_MS = 60_000;

let _activeRefresh: Promise<RefreshSessionOutcome> | null = null;

export class RefreshSessionUseCase {
  constructor(private readonly refreshTokenFn: RefreshTokenFn) {}

  async execute(tokenSet: TokenSet): Promise<RefreshSessionOutcome> {
    const now = Date.now();
    const timeLeft = tokenSet.accessExpiresAt - now;

    if (timeLeft > EXPIRY_THRESHOLD_MS) {
      return { ok: true, tokenSet };
    }

    if (!_activeRefresh) {
      _activeRefresh = this._doRefresh(tokenSet.refreshToken);
    }

    try {
      return await _activeRefresh;
    } finally {
      if (_activeRefresh) {
        _activeRefresh = null;
      }
    }
  }

  private async _doRefresh(refreshToken?: string): Promise<RefreshSessionOutcome> {
    if (!refreshToken) return { ok: false, reason: 'expired' };

    try {
      const newTokenSet = await this.refreshTokenFn(refreshToken);
      if (!newTokenSet) return { ok: false, reason: 'network_error' };
      return { ok: true, tokenSet: newTokenSet };
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('invalid_grant')) {
        return { ok: false, reason: 'invalid_grant' };
      }
      return { ok: false, reason: 'network_error' };
    }
  }
}

export function resetRefreshPromise(): void {
  _activeRefresh = null;
}
