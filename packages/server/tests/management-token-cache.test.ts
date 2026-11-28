import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { issued, ok, setup } from './management-token-fixtures';

describe('Management token cache', () => {
  beforeEach(() => vi.useFakeTimers({ now: 0 }));
  afterEach(() => vi.useRealTimers());

  it('issues one token for 100 sequential calls', async () => {
    const { gw, fetchMock } = setup(vi.fn().mockResolvedValue(issued('t1')));
    for (let i = 0; i < 100; i += 1) {
      expect(await gw.obtainManagementToken()).toStrictEqual({ ok: true, token: 't1' });
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps the client_credentials request unchanged', async () => {
    const { gw, fetchMock } = setup(vi.fn().mockResolvedValue(issued('t1')));
    await gw.obtainManagementToken();
    const [url, init] = fetchMock.mock.calls[0] as [string, { method: string; body: string }];
    expect(url).toBe('https://tenant.us.auth0.com/oauth/token');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      grant_type: 'client_credentials', client_id: 'cid', client_secret: 'sec',
      audience: 'https://tenant.us.auth0.com/api/v2/',
    });
  });

  it.each([
    ['reuses the token with exactly 300s left', 300_000, 't1', 1],
    ['renews the token with 299s left', 299_000, 't2', 2],
  ])('%s', async (_name, remainingMs, token, calls) => {
    const { gw, fetchMock } = setup(vi.fn().mockResolvedValueOnce(issued('t1', 3600)).mockResolvedValueOnce(issued('t2', 3600)));
    await gw.obtainManagementToken();
    vi.setSystemTime(3_600_000 - remainingMs);
    expect(await gw.obtainManagementToken()).toStrictEqual({ ok: true, token });
    expect(fetchMock).toHaveBeenCalledTimes(calls);
  });

  it('counts the lifetime from the start of the request', async () => {
    const { gw, fetchMock } = setup(vi.fn().mockImplementation(async () => {
      vi.setSystemTime(Date.now() + 10_000);
      return issued('t1', 3600);
    }));
    await gw.obtainManagementToken();
    vi.setSystemTime(3_301_000);
    await gw.obtainManagementToken();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shares the token between getUserMetadata and getUserEmailVerified', async () => {
    const { gw, fetchMock } = setup(vi.fn().mockImplementation(async (url: string) => (
      url.endsWith('/oauth/token') ? issued('t1') : ok({ email_verified: true, app_metadata: {} })
    )));
    await gw.getUserMetadata('auth0|1');
    expect(await gw.getUserEmailVerified('auth0|1')).toBe(true);
    expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/oauth/token'))).toHaveLength(1);
  });

  it('keeps one token per gateway instance', async () => {
    const fetchMock = vi.fn().mockResolvedValue(issued('t1'));
    const first = setup(fetchMock).gw;
    const second = setup(fetchMock).gw;
    await first.obtainManagementToken();
    await second.obtainManagementToken();
    await first.obtainManagementToken();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
