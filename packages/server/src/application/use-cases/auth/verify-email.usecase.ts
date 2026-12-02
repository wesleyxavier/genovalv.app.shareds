import type { IEmailVerificationRepository } from '@genovalv/core';
import { isTrustedVerifyUrl } from '@genovalv/core';
import type { ClockPort } from './clock-port';

export interface VerifyEmailInput {
  hash: string;
  verifyUrl: string;
}

export type VerifyEmailOutcome =
  | { ok: true; redirectUrl: string }
  | { ok: false; code: 'verify_failed' };

export class VerifyEmailUseCase {
  constructor(
    private readonly repo: IEmailVerificationRepository,
    private readonly clock: ClockPort,
  ) {}

  async execute(input: VerifyEmailInput): Promise<VerifyEmailOutcome> {
    if (!input.hash) return { ok: false, code: 'verify_failed' };

    if (!isTrustedVerifyUrl(input.verifyUrl)) {
      return { ok: false, code: 'verify_failed' };
    }

    const record = await this.repo.findByHash(input.hash);
    if (!record) return { ok: false, code: 'verify_failed' };

    if (!record.expiresAt) return { ok: false, code: 'verify_failed' };

    if (this.clock.now() > record.expiresAt) {
      return { ok: false, code: 'verify_failed' };
    }

    const verified = await this.repo.markVerified(record.userId, input.hash);
    if (!verified) return { ok: false, code: 'verify_failed' };

    const redirectUrl = new URL(input.verifyUrl).searchParams.get('u') ?? '/';

    return { ok: true, redirectUrl };
  }
}
