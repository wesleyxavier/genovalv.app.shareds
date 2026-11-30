import { vi } from 'vitest';
import { Auth0Gateway } from '../src/index';

const CONFIG = {
  auth0Domain: 'tenant.us.auth0.com', auth0ClientId: 'cid', auth0ClientSecret: 'sec',
  auth0MgmtClientId: '', auth0MgmtClientSecret: '', auth0Audience: 'https://api',
  auth0CallbackUrl: 'https://app/cb', auth0LogoutReturnUrl: 'https://app/logout',
};

export const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
export const issued = (token: string, expiresIn: unknown = 86400) => ok({ access_token: token, expires_in: expiresIn });

export function setup(fetchMock = vi.fn()) {
  return { fetchMock, gw: new Auth0Gateway(CONFIG, fetchMock as unknown as typeof fetch) };
}
