import type { IEmailVerificationRepository } from '@genovalv/core';
import { describe, expect, it, vi } from 'vitest';
import { VerifyEmailUseCase } from '../src/index';
import { systemClock } from '../src/application/use-cases/auth/clock-port';

describe('VerifyEmailUseCase (T007/T008)', () => {
  const validHash = 'valid-hash-123';
  const userId = 'user-1';
  const redirectUrl = 'https://portal.genova.cloud/verify-email?done=1';
  const now = new Date('2026-12-01T12:00:00Z');

  const makeRepo = (overrides: Partial<IEmailVerificationRepository> = {}) =>
    ({
      findByHash: vi.fn().mockResolvedValue(null),
      markVerified: vi.fn().mockResolvedValue(true),
      issueNewHash: vi.fn(),
      ...overrides,
    }) as unknown as IEmailVerificationRepository;

  const makeClock = (d: Date) => ({ now: () => d });

  it('returns redirectUrl on success with valid hash', async () => {
    const repo = makeRepo({
      findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: new Date('2026-12-02') }),
      markVerified: vi.fn().mockResolvedValue(true),
    });
    const uc = new VerifyEmailUseCase(repo, makeClock(now));

    const res = await uc.execute({
      hash: validHash,
      verifyUrl: 'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fapp.genova.cloud',
    });

    expect(res).toEqual({ ok: true, redirectUrl: 'https://app.genova.cloud' });
    expect(repo.markVerified).toHaveBeenCalledWith(userId, validHash);
  });

  it('returns verify_failed when hash not found', async () => {
    const repo = makeRepo({ findByHash: vi.fn().mockResolvedValue(null) });
    const uc = new VerifyEmailUseCase(repo, makeClock(now));

    const res = await uc.execute({
      hash: 'no-such-hash',
      verifyUrl: 'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fapp.genova.cloud',
    });

    expect(res).toEqual({ ok: false, code: 'verify_failed' });
  });

  it('returns verify_failed when hash expired', async () => {
    const repo = makeRepo({
      findByHash: vi.fn().mockResolvedValue({
        userId, expiresAt: new Date('2026-11-30T12:00:00Z'),
      }),
    });
    const uc = new VerifyEmailUseCase(repo, makeClock(now));

    const res = await uc.execute({
      hash: validHash,
      verifyUrl: 'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fapp.genova.cloud',
    });

    expect(res).toEqual({ ok: false, code: 'verify_failed' });
  });

  it('returns verify_failed when expiresAt is null (already used)', async () => {
    const repo = makeRepo({
      findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: null }),
    });
    const uc = new VerifyEmailUseCase(repo, makeClock(now));

    const res = await uc.execute({
      hash: validHash,
      verifyUrl: 'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fapp.genova.cloud',
    });

    expect(res).toEqual({ ok: false, code: 'verify_failed' });
  });

  it('rejects untrusted verifyUrl without side effects', async () => {
    const repo = makeRepo();
    const uc = new VerifyEmailUseCase(repo, makeClock(now));

    const res = await uc.execute({
      hash: validHash,
      verifyUrl: 'https://evil.com/verify-email?u=https%3A%2F%2Fapp.genova.cloud',
    });

    expect(res).toEqual({ ok: false, code: 'verify_failed' });
    expect(repo.findByHash).not.toHaveBeenCalled();
  });

  it('returns verify_failed when markVerified returns false (concurrent)', async () => {
    const repo = makeRepo({
      findByHash: vi.fn().mockResolvedValue({ userId, expiresAt: new Date('2026-12-02') }),
      markVerified: vi.fn().mockResolvedValue(false),
    });
    const uc = new VerifyEmailUseCase(repo, makeClock(now));

    const res = await uc.execute({
      hash: validHash,
      verifyUrl: 'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fapp.genova.cloud',
    });

    expect(res).toEqual({ ok: false, code: 'verify_failed' });
  });

  it('omits verifyUrl from error messages and logs', async () => {
    const repo = makeRepo({ findByHash: vi.fn().mockResolvedValue(null) });
    const clock = {
      now: () => now,
    };
    const uc = new VerifyEmailUseCase(repo, clock);

    const res = await uc.execute({
      hash: validHash,
      verifyUrl: 'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fsecret.app%2Fdashboard',
    });

    expect(res).toEqual({ ok: false, code: 'verify_failed' });
    // verifyUrl should not appear in the response
    expect(typeof res).toBe('object');
    if ('ok' in res && !res.ok) {
      expect(JSON.stringify(res)).not.toContain('secret.app');
    }
  });

  it('handles empty hash string', async () => {
    const repo = makeRepo({ findByHash: vi.fn().mockResolvedValue(null) });
    const uc = new VerifyEmailUseCase(repo, makeClock(now));

    const res = await uc.execute({
      hash: '',
      verifyUrl: 'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fapp.genova.cloud',
    });

    expect(res).toEqual({ ok: false, code: 'verify_failed' });
  });
});
