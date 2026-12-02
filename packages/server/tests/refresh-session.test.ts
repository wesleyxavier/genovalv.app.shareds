import { afterEach, describe, expect, it, vi } from 'vitest';
import { RefreshSessionUseCase } from '../src/application/use-cases/auth/refresh-session.usecase';

describe('RefreshSessionUseCase (T021)', () => {
  const futureExpiry = Date.now() + 3600000;
  const soonExpiry = Date.now() + 30000;
  const refreshToken = 'rt';

  afterEach(() => {
    vi.useRealTimers();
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

  it('never shares a renewal between different sessions', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 30000);
    const byRefresh = (rt: string) => ({ accessToken: `at-of-${rt}`, refreshToken: `${rt}-new`, accessExpiresAt: Date.now() + 3600000 });
    const fn = vi.fn(async (rt: string) => byRefresh(rt));
    const uc = new RefreshSessionUseCase(fn);
    const expiring = (rt: string) => ({ accessToken: 'old', refreshToken: rt, accessExpiresAt: Date.now() + 30000 });

    const [alice, bob] = await Promise.all([uc.execute(expiring('alice')), uc.execute(expiring('bob'))]);

    expect(fn).toHaveBeenCalledTimes(2);
    expect(alice).toEqual({ ok: true, tokenSet: byRefresh('alice') });
    expect(bob).toEqual({ ok: true, tokenSet: byRefresh('bob') });
  });

  it('does not share state across use case instances', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 30000);
    const make = (label: string) => vi.fn().mockResolvedValue({ accessToken: label, refreshToken: label, accessExpiresAt: Date.now() + 3600000 });
    const fnA = make('a');
    const fnB = make('b');
    const expiring = { accessToken: 'old', refreshToken: 'same-rt', accessExpiresAt: Date.now() + 30000 };

    await Promise.all([new RefreshSessionUseCase(fnA).execute(expiring), new RefreshSessionUseCase(fnB).execute(expiring)]);

    expect(fnA).toHaveBeenCalledTimes(1);
    expect(fnB).toHaveBeenCalledTimes(1);
  });

  it('renews again after a finished renewal (no stale promise)', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 30000);
    const fn = vi.fn().mockResolvedValue({ accessToken: 'n', refreshToken: 'n', accessExpiresAt: Date.now() + 30000 });
    const uc = new RefreshSessionUseCase(fn);
    const expiring = { accessToken: 'old', refreshToken, accessExpiresAt: Date.now() + 30000 };

    await uc.execute(expiring);
    await uc.execute(expiring);

    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('returns network_error when the renewal yields nothing or fails for another reason', async () => {
    const expiring = { accessToken: 'at', refreshToken, accessExpiresAt: Date.now() + 30000 };
    expect(await new RefreshSessionUseCase(vi.fn().mockResolvedValue(null)).execute(expiring)).toEqual({ ok: false, reason: 'network_error' });
    expect(await new RefreshSessionUseCase(vi.fn().mockRejectedValue(new Error('boom'))).execute(expiring)).toEqual({ ok: false, reason: 'network_error' });
    expect(await new RefreshSessionUseCase(vi.fn().mockRejectedValue('weird')).execute(expiring)).toEqual({ ok: false, reason: 'network_error' });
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
