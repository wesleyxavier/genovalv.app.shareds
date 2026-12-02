import { randomUUID } from 'node:crypto';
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

/**
 * Issues a new verification code (GUID v4, 24 h) and asks Auth0 for the e-mail in the name of the
 * application that owns the user. Callers must answer the same message whatever the outcome.
 */
export class ResendVerificationEmailUseCase {
  /** @param clientId Auth0 application (`client_id`) the e-mail is sent in the name of: the ERP for customers, the Admin for admins. */
  constructor(
    private readonly auth0: IAuth0Gateway,
    private readonly counter: IResendCounter,
    private readonly repo: IEmailVerificationRepository,
    private readonly clock: ClockPort,
    private readonly clientId: string,
  ) {}

  async execute(userId: string): Promise<ResendVerificationOutcome> {
    const now = this.clock.now();
    if (!(await this.counter.tryConsume(userId, now))) return { ok: false, code: 'rate_limited' };

    const hash = randomUUID();
    await this.repo.issueNewHash(userId, hash, new Date(now.getTime() + VERIFICATION_HASH_TTL_MS));
    await this.auth0.updateUserMetadata(userId, { email_verify_hash: hash }).catch(() => false);
    await this.auth0.requestVerificationEmail(userId, this.clientId).catch(() => undefined);

    return { ok: true };
  }
}
