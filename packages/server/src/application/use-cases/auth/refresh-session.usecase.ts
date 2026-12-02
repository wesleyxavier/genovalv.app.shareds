import type { TokenSet } from '@genovalv/core';

export type RefreshSessionOutcome =
  | { ok: true; tokenSet: TokenSet }
  | { ok: false; reason: 'expired' | 'invalid_grant' | 'network_error' };

export type RefreshTokenFn = (refreshToken: string) => Promise<TokenSet | null>;

const EXPIRY_THRESHOLD_MS = 60_000;

export class RefreshSessionUseCase {
  /** In-flight renewals keyed by refresh token: one renewal per session, never shared across sessions. */
  private readonly inFlight = new Map<string, Promise<RefreshSessionOutcome>>();

  constructor(private readonly refreshTokenFn: RefreshTokenFn) {}

  async execute(tokenSet: TokenSet): Promise<RefreshSessionOutcome> {
    if (tokenSet.accessExpiresAt - Date.now() > EXPIRY_THRESHOLD_MS) return { ok: true, tokenSet };
    if (!tokenSet.refreshToken) return { ok: false, reason: 'expired' };

    const key = tokenSet.refreshToken;
    const pending = this.inFlight.get(key) ?? this.renew(key);
    this.inFlight.set(key, pending);
    return pending;
  }

  private async renew(refreshToken: string): Promise<RefreshSessionOutcome> {
    try {
      const tokenSet = await this.refreshTokenFn(refreshToken);
      return tokenSet ? { ok: true, tokenSet } : { ok: false, reason: 'network_error' };
    } catch (err) {
      const invalidGrant = err instanceof Error && err.message.includes('invalid_grant');
      return { ok: false, reason: invalidGrant ? 'invalid_grant' : 'network_error' };
    } finally {
      this.inFlight.delete(refreshToken);
    }
  }
}
