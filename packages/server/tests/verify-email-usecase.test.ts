import { AUTH0_VERIFY_EMAIL_PATHS, type IEmailVerificationRepository } from '@genovalv/core';
import { describe, expect, it, vi } from 'vitest';
import { VerifyEmailUseCase } from '../src/index';

describe('VerifyEmailUseCase (T007/T008)', () => {
  const validHash = '3f6c1c52-9a0e-4c53-9c1f-0a6f4d2b7e11';
  const userId = 'user-1';
  const ticketUrl = 'https://genova-dev.us.auth0.com/u/email-verification?ticket=secret-ticket#';
  const now = new Date('2026-12-01T12:00:00Z');
  const auth0 = { domain: 'genova-dev.us.auth0.com', paths: AUTH0_VERIFY_EMAIL_PATHS };
  const failed = { ok: false, code: 'verify_failed' };

  const makeRepo = (overrides: Partial<IEmailVerificationRepository> = {}) =>
    ({
      findByHash: vi.fn().mockResolvedValue(null),
      markVerified: vi.fn().mockResolvedValue(true),
      issueNewHash: vi.fn(),
      ...overrides,
    }) as unknown as IEmailVerificationRepository;

  const makeUseCase = (repo: IEmailVerificationRepository, at: Date = now) =>
    new VerifyEmailUseCase(repo, { now: () => at }, auth0);

  const valid = () => makeRepo({ findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: new Date('2026-12-02') }) });

  it('redirects to the Auth0 ticket URL itself on success', async () => {
    const repo = valid();
    const res = await makeUseCase(repo).execute({ hash: validHash, verifyUrl: ticketUrl });

    expect(res).toEqual({ ok: true, redirectUrl: ticketUrl });
    expect(repo.markVerified).toHaveBeenCalledWith(userId, validHash);
  });

  it('refuses a URL that is not on the Auth0 domain, with no side effect', async () => {
    const repo = makeRepo();
    const res = await makeUseCase(repo).execute({ hash: validHash, verifyUrl: 'https://evil.com/u/email-verification?ticket=x' });

    expect(res).toEqual(failed);
    expect(repo.findByHash).not.toHaveBeenCalled();
    expect(repo.markVerified).not.toHaveBeenCalled();
  });

  it('refuses the app portal URL that the old validator trusted', async () => {
    const res = await makeUseCase(makeRepo()).execute({ hash: validHash, verifyUrl: 'https://portal.genova.cloud/verify-email' });
    expect(res).toEqual(failed);
  });

  it.each([
    ['unknown hash', makeRepo()],
    ['already used (no expiry)', makeRepo({ findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: null }) })],
    ['expired', makeRepo({ findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: new Date('2026-11-30T12:00:00Z') }) })],
    ['lost a concurrent verification', makeRepo({
      findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: new Date('2026-12-02') }),
      markVerified: vi.fn().mockResolvedValue(false),
    })],
  ])('gives the same refusal for %s', async (_label, repo) => {
    expect(await makeUseCase(repo).execute({ hash: validHash, verifyUrl: ticketUrl })).toEqual(failed);
  });

  it('refuses an empty hash without querying', async () => {
    const repo = makeRepo();
    expect(await makeUseCase(repo).execute({ hash: '', verifyUrl: ticketUrl })).toEqual(failed);
    expect(repo.findByHash).not.toHaveBeenCalled();
  });

  it('never echoes the ticket URL in a refusal', async () => {
    const res = await makeUseCase(makeRepo()).execute({ hash: validHash, verifyUrl: ticketUrl });
    expect(JSON.stringify(res)).not.toContain('secret-ticket');
  });

  it('accepts a hash exactly at its expiry instant', async () => {
    const repo = makeRepo({ findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: now }) });
    expect(await makeUseCase(repo).execute({ hash: validHash, verifyUrl: ticketUrl })).toEqual({ ok: true, redirectUrl: ticketUrl });
  });
});
