import { describe, expect, it, vi } from 'vitest';
import type {
  IAuth0Gateway,
  IEmailVerificationRepository,
  IResendCounter,
} from '@genovalv/core';
import { ResendVerificationEmailUseCase } from '../src/index';

describe('ResendVerificationEmailUseCase (T013)', () => {
  const clock = { now: () => new Date('2026-01-01T00:00:00Z') };

  const buildDeps = () => ({
    auth0: {
      requestVerificationEmail: vi.fn().mockResolvedValue({ ok: true }),
      updateUserMetadata: vi.fn().mockResolvedValue(true),
    } as unknown as IAuth0Gateway,
    counter: {
      tryConsume: vi.fn().mockResolvedValue(true),
    } as unknown as IResendCounter,
    repo: {
      issueNewHash: vi.fn().mockResolvedValue(undefined),
    } as unknown as IEmailVerificationRepository,
  });

  it('resends verification email when limits allow', async () => {
    const deps = buildDeps();
    const uc = new ResendVerificationEmailUseCase(deps.auth0, deps.counter, deps.repo, clock);

    const result = await uc.execute('auth0|1');

    expect(result).toEqual({ ok: true });
    expect(deps.counter.tryConsume).toHaveBeenCalledWith('auth0|1', expect.any(Date));
    expect(deps.auth0.requestVerificationEmail).toHaveBeenCalledWith('auth0|1');
    expect(deps.auth0.updateUserMetadata).toHaveBeenCalledWith('auth0|1', { email_verify_hash: expect.any(String) });
    expect(deps.repo.issueNewHash).toHaveBeenCalledWith(
      'auth0|1',
      expect.any(String),
      expect.any(Date),
    );
  });

  it('returns rate_limited when counter rejects', async () => {
    const deps = buildDeps();
    deps.counter.tryConsume.mockResolvedValue(false);
    const uc = new ResendVerificationEmailUseCase(deps.auth0, deps.counter, deps.repo, clock);

    const result = await uc.execute('auth0|1');

    expect(result).toEqual({ ok: false, code: 'rate_limited' });
    expect(deps.auth0.requestVerificationEmail).not.toHaveBeenCalled();
  });

  it('returns ok even when Auth0 call fails (idempotent)', async () => {
    const deps = buildDeps();
    deps.auth0.requestVerificationEmail.mockResolvedValue({ ok: false, status: 500 });
    const uc = new ResendVerificationEmailUseCase(deps.auth0, deps.counter, deps.repo, clock);

    const result = await uc.execute('auth0|1');

    expect(result).toEqual({ ok: true });
  });
});
