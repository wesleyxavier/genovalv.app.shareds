import { randomBytes } from 'node:crypto';
import type {
  IAuth0Gateway,
  IEmailVerificationRepository,
  IResendCounter,
} from '@genovalv/core';
import type { ClockPort } from './clock-port';

export type ResendVerificationOutcome =
  | { ok: true }
  | { ok: false; code: 'rate_limited' };

export const VERIFICATION_HASH_TTL_MS = 24 * 60 * 60 * 1000;

export class ResendVerificationEmailUseCase {
  constructor(
    private readonly auth0: IAuth0Gateway,
    private readonly counter: IResendCounter,
    private readonly repo: IEmailVerificationRepository,
    private readonly clock: ClockPort,
  ) {}

  async execute(userId: string): Promise<ResendVerificationOutcome> {
    const now = this.clock.now();

    const allowed = await this.counter.tryConsume(userId, now);
    if (!allowed) return { ok: false, code: 'rate_limited' };

    const hash = randomBytes(16).toString('base64url');
    const expiresAt = new Date(now.getTime() + VERIFICATION_HASH_TTL_MS);

    await this.repo.issueNewHash(userId, hash, expiresAt);
    await this.auth0.updateUserMetadata(userId, { email_verify_hash: hash });

    await this.auth0.requestVerificationEmail(userId).catch(() => undefined);

    return { ok: true };
  }
}
