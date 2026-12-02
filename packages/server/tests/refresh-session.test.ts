import { afterEach, describe, expect, it, vi } from 'vitest';
import { RefreshSessionUseCase, resetRefreshPromise } from '../src/application/use-cases/auth/refresh-session.usecase';

describe('RefreshSessionUseCase (T021)', () => {
  const futureExpiry = Date.now() + 3600000;
  const soonExpiry = Date.now() + 30000;
  const refreshToken = 'rt';

  afterEach(() => {
    vi.useRealTimers();
    resetRefreshPromise();
  });

  it('returns tokenSet unchanged when plenty of time left', async () => {
    const fn = vi.fn();
    const uc = new RefreshSessionUseCase(fn);
    const result = await uc.execute({
      accessToken: 'at',
      refreshToken,
      accessExpiresAt: futureExpiry,
    });
    expect(result).toEqual({ ok: true, tokenSet: expect.objectContaining({ accessToken: 'at' }) });
    expect(fn).not.toHaveBeenCalled();
  });

  it('refreshes when less than 60s remaining', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 30000);

    const newTokenSet = {
      accessToken: 'new-at',
      refreshToken: 'new-rt',
      accessExpiresAt: Date.now() + 3600000,
    };
    const fn = vi.fn().mockResolvedValue(newTokenSet);
    const uc = new RefreshSessionUseCase(fn);

    const result = await uc.execute({
      accessToken: 'old-at',
      refreshToken,
      accessExpiresAt: Date.now() + 30000,
    });

    expect(result).toEqual({ ok: true, tokenSet: newTokenSet });
    expect(fn).toHaveBeenCalledWith(refreshToken);
  });

  it('shares Promise when called concurrently', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 30000);

    const fn = vi.fn().mockResolvedValue({
      accessToken: 'new-at',
      refreshToken: 'new-rt',
      accessExpiresAt: Date.now() + 3600000,
    });
    const uc = new RefreshSessionUseCase(fn);

    const tokenSet = {
      accessToken: 'old-at',
      refreshToken,
      accessExpiresAt: Date.now() + 30000,
    };

    const [r1, r2] = await Promise.all([uc.execute(tokenSet), uc.execute(tokenSet)]);

    expect(r1.ok && r2.ok).toBe(true);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('returns invalid_grant when refresh fails with that error', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('invalid_grant'));
    const uc = new RefreshSessionUseCase(fn);

    const result = await uc.execute({
      accessToken: 'at',
      refreshToken,
      accessExpiresAt: Date.now() + 30000,
    });

    expect(result).toEqual({ ok: false, reason: 'invalid_grant' });
  });

  it('returns expired when no refreshToken', async () => {
    const fn = vi.fn();
    const uc = new RefreshSessionUseCase(fn);

    const result = await uc.execute({
      accessToken: 'at',
      accessExpiresAt: Date.now() + 30000,
    });

    expect(result).toEqual({ ok: false, reason: 'expired' });
    expect(fn).not.toHaveBeenCalled();
  });
});
