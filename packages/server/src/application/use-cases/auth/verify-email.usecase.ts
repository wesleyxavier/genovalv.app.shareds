import type { IEmailVerificationRepository, TrustedVerifyUrlOptions } from '@genovalv/core';
import { isTrustedVerifyUrl } from '@genovalv/core';
import type { ClockPort } from './clock-port';

export interface VerifyEmailInput {
  /** `h` of the e-mail link: the single-use `email_verify_hash` (GUID v4). */
  hash: string;
  /** `u` of the e-mail link: the Auth0 verification ticket URL. It is a credential: never log it. */
  verifyUrl: string;
}

export type VerifyEmailOutcome =
  | { ok: true; redirectUrl: string }
  | { ok: false; code: 'verify_failed' };

const FAILED: VerifyEmailOutcome = { ok: false, code: 'verify_failed' };

export class VerifyEmailUseCase {
  /** @param auth0 Auth0 domain of the environment and the paths accepted for the ticket. */
  constructor(
    private readonly repo: IEmailVerificationRepository,
    private readonly clock: ClockPort,
    private readonly auth0: TrustedVerifyUrlOptions,
  ) {}

  async execute(input: VerifyEmailInput): Promise<VerifyEmailOutcome> {
    if (!input.hash || !isTrustedVerifyUrl(input.verifyUrl, this.auth0)) return FAILED;

    const record = await this.repo.findByHash(input.hash);
    if (!record?.expiresAt || this.clock.now() > record.expiresAt) return FAILED;

    const verified = await this.repo.markVerified(record.userId, input.hash);
    return verified ? { ok: true, redirectUrl: input.verifyUrl } : FAILED;
  }
}
