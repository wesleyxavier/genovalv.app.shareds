import { describe, expect, it, vi } from 'vitest';
import { Auth0Gateway } from '../src/index';
import { patchUserMetadata, requestVerificationEmailJob } from '../src/infrastructure/auth0/verification-email';

const BASE = 'https://t.auth0.com';
const okToken = async () => ({ ok: true as const, token: 'mgmt-token' });
const failedToken = async () => ({ ok: false as const, status: 401, errorBody: 'no' });
const json = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });

describe('requestVerificationEmailJob (T013)', () => {
  it('asks Auth0 for the e-mail in the name of the given application (client_id)', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json(201, { id: 'job' }));

    const res = await requestVerificationEmailJob(BASE, fetchFn, okToken, 'auth0|1', 'erp-client-id');

    expect(res).toEqual({ ok: true });
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe(`${BASE}/api/v2/jobs/verification-email`);
    expect(init.method).toBe('POST');
    expect(init.headers.authorization).toBe('Bearer mgmt-token');
    expect(JSON.parse(init.body)).toEqual({ user_id: 'auth0|1', client_id: 'erp-client-id' });
  });

  it('refuses to call Auth0 without a client_id (would use the global application)', async () => {
    const fetchFn = vi.fn();
    expect(await requestVerificationEmailJob(BASE, fetchFn, okToken, 'auth0|1', '')).toEqual({ ok: false, status: 400 });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('returns the status instead of throwing when Auth0 refuses', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json(429));
    expect(await requestVerificationEmailJob(BASE, fetchFn, okToken, 'auth0|1', 'c')).toEqual({ ok: false, status: 429 });
  });

  it('returns 500 when the management token is unavailable or the network fails', async () => {
    expect(await requestVerificationEmailJob(BASE, vi.fn(), failedToken, 'auth0|1', 'c')).toEqual({ ok: false, status: 500 });
    expect(await requestVerificationEmailJob(BASE, vi.fn().mockRejectedValue(new Error('net')), okToken, 'auth0|1', 'c')).toEqual({ ok: false, status: 500 });
  });
});

describe('patchUserMetadata (T014)', () => {
  it('patches user_metadata with the user id URL-encoded', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json(200));

    const ok = await patchUserMetadata(BASE, fetchFn, okToken, 'auth0|1', { email_verify_hash: 'h' });

    expect(ok).toBe(true);
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe(`${BASE}/api/v2/users/auth0%7C1`);
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(init.body)).toEqual({ user_metadata: { email_verify_hash: 'h' } });
  });

  it('returns false for a refusal, a missing user id, a missing token or a network failure', async () => {
    expect(await patchUserMetadata(BASE, vi.fn().mockResolvedValue(json(404)), okToken, 'auth0|1', {})).toBe(false);
    expect(await patchUserMetadata(BASE, vi.fn(), okToken, '', {})).toBe(false);
    expect(await patchUserMetadata(BASE, vi.fn(), failedToken, 'auth0|1', {})).toBe(false);
    expect(await patchUserMetadata(BASE, vi.fn().mockRejectedValue(new Error('net')), okToken, 'auth0|1', {})).toBe(false);
  });
});

describe('Auth0Gateway delegation', () => {
  it('passes the application client_id through requestVerificationEmail', async () => {
    const fetchFn = vi.fn(async (url: string) =>
      String(url).endsWith('/oauth/token') ? json(200, { access_token: 'm', expires_in: 3600 }) : json(201, {}));
    const gateway = new Auth0Gateway(
      {
        auth0Domain: 't.auth0.com', auth0ClientId: 'own', auth0ClientSecret: 's', auth0MgmtClientId: 'mc',
        auth0MgmtClientSecret: 'ms', auth0Audience: '', auth0CallbackUrl: 'x', auth0LogoutReturnUrl: 'y',
      },
      fetchFn as unknown as typeof fetch,
    );

    const res = await gateway.requestVerificationEmail('auth0|1', 'erp-client-id');

    expect(res).toEqual({ ok: true });
    const job = fetchFn.mock.calls.find(([u]) => String(u).includes('verification-email'));
    expect(JSON.parse((job?.[1] as RequestInit).body as string).client_id).toBe('erp-client-id');
  });
});
