import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Auth0Gateway } from '../src/index';
import { issued, ok, setup } from './management-token-fixtures';

describe('Management token cache: concurrency and failures', () => {
  beforeEach(() => vi.useFakeTimers({ now: 0 }));
  afterEach(() => vi.useRealTimers());

  const tenCalls = (gw: Auth0Gateway) => Array.from({ length: 10 }, () => gw.obtainManagementToken());

  it('issues a single token for 10 concurrent calls', async () => {
    const { gw, fetchMock } = setup(vi.fn().mockResolvedValue(issued('t1')));
    const results = await Promise.all(tenCalls(gw));
    expect(results).toStrictEqual(Array(10).fill({ ok: true, token: 't1' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shares a refusal with all waiters and retries afterwards', async () => {
    const refusal = { ok: false, status: 401, text: async () => 'denied' };
    const { gw, fetchMock } = setup(vi.fn().mockResolvedValueOnce(refusal).mockResolvedValueOnce(issued('t1')));
    const results = await Promise.all(tenCalls(gw));
    expect(results).toStrictEqual(Array(10).fill({ ok: false, status: 401, errorBody: 'denied' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await gw.obtainManagementToken()).toStrictEqual({ ok: true, token: 't1' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shares a network rejection with all waiters and retries afterwards', async () => {
    const { gw, fetchMock } = setup(vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(issued('t1')));
    const results = await Promise.allSettled(tenCalls(gw));
    expect(results.every((r) => r.status === 'rejected' && (r.reason as Error).message === 'offline')).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await gw.obtainManagementToken()).toStrictEqual({ ok: true, token: 't1' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each<[string, unknown]>([
    ['missing', undefined], ['zero', 0], ['negative', -1], ['text', '86400'], ['NaN', Number.NaN], ['infinite', Infinity],
    ['below the margin', 299],
  ])('returns but does not reuse a token with %s lifetime', async (_name, expiresIn) => {
    const first = ok({ access_token: 't1', expires_in: expiresIn });
    const { gw, fetchMock } = setup(vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(issued('t2')));
    expect(await gw.obtainManagementToken()).toStrictEqual({ ok: true, token: 't1' });
    expect(await gw.obtainManagementToken()).toStrictEqual({ ok: true, token: 't2' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each<[string, unknown]>([
    ['missing', undefined], ['empty', ''],
  ])('does not cache a %s access_token', async (_name, accessToken) => {
    const { gw, fetchMock } = setup(vi.fn().mockResolvedValue(ok({ access_token: accessToken, expires_in: 86400 })));
    expect(await gw.obtainManagementToken()).toStrictEqual({ ok: true, token: accessToken });
    await gw.obtainManagementToken();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('returns the renewal failure instead of the previous token', async () => {
    const failure = { ok: false, status: 503, text: async () => 'unavailable' };
    const { gw } = setup(vi.fn().mockResolvedValueOnce(issued('t1', 3600)).mockResolvedValueOnce(failure));
    await gw.obtainManagementToken();
    vi.setSystemTime(3_301_000);
    expect(await gw.obtainManagementToken()).toStrictEqual({ ok: false, status: 503, errorBody: 'unavailable' });
  });
});
