import { describe, expect, it, vi } from 'vitest';
import type {
  IAuth0Gateway,
  IEmailVerificationRepository,
  IResendCounter,
} from '@genovalv/core';
import { ResendVerificationEmailUseCase, VERIFICATION_HASH_TTL_MS } from '../src/index';

const GUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('ResendVerificationEmailUseCase (T012/T015)', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  const clock = { now: () => now };
  const CLIENT_ID = 'erp-client-id';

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

  const build = (deps = buildDeps()) => ({
    deps,
    uc: new ResendVerificationEmailUseCase(deps.auth0, deps.counter, deps.repo, clock, CLIENT_ID),
  });

  it('issues a GUID v4 hash valid for 24 h and asks for the e-mail in the name of the app', async () => {
    const { deps, uc } = build();

    const result = await uc.execute('auth0|1');

    expect(result).toEqual({ ok: true });
    expect(deps.counter.tryConsume).toHaveBeenCalledWith('auth0|1', now);
    const [, hash, expiresAt] = (deps.repo.issueNewHash as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(hash).toMatch(GUID_V4);
    expect(expiresAt).toEqual(new Date(now.getTime() + VERIFICATION_HASH_TTL_MS));
    expect(deps.auth0.updateUserMetadata).toHaveBeenCalledWith('auth0|1', { email_verify_hash: hash });
    expect(deps.auth0.requestVerificationEmail).toHaveBeenCalledWith('auth0|1', CLIENT_ID);
  });

  it('issues a different hash on every resend', async () => {
    const { deps, uc } = build();
    await uc.execute('auth0|1');
    await uc.execute('auth0|1');
    const calls = (deps.repo.issueNewHash as ReturnType<typeof vi.fn>).mock.calls;
    expect(calls[0][1]).not.toBe(calls[1][1]);
  });

  it('returns rate_limited and does nothing else when the counter rejects', async () => {
    const deps = buildDeps();
    (deps.counter.tryConsume as ReturnType<typeof vi.fn>).mockResolvedValue(false);
    const { uc } = build(deps);

    const result = await uc.execute('auth0|1');

    expect(result).toEqual({ ok: false, code: 'rate_limited' });
    expect(deps.repo.issueNewHash).not.toHaveBeenCalled();
    expect(deps.auth0.requestVerificationEmail).not.toHaveBeenCalled();
  });

  it('returns ok even when Auth0 refuses the e-mail (the caller always answers the same)', async () => {
    const deps = buildDeps();
    (deps.auth0.requestVerificationEmail as ReturnType<typeof vi.fn>).mockResolvedValue({ ok: false, status: 500 });
    const { uc } = build(deps);

    expect(await uc.execute('auth0|1')).toEqual({ ok: true });
  });

  it('returns ok even when the Auth0 call throws', async () => {
    const deps = buildDeps();
    (deps.auth0.requestVerificationEmail as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('net'));
    const { uc } = build(deps);

    expect(await uc.execute('auth0|1')).toEqual({ ok: true });
  });
});
