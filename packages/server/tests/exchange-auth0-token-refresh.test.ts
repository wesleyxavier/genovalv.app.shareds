import { describe, expect, it, vi } from 'vitest';
import { exchangeAuth0Token } from '../src/infrastructure/auth0/exchange-auth0-token';

describe('exchangeAuth0Token — refreshToken + expiresIn (T018)', () => {
  it('returns refreshToken and expiresIn when present in response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        id_token: 'idt',
        access_token: 'at',
        refresh_token: 'rt',
        expires_in: 86400,
      }),
    });

    const result = await exchangeAuth0Token('https://test.auth0.com', {}, mockFetch);

    expect(result).toEqual({
      ok: true,
      idToken: 'idt',
      accessToken: 'at',
      refreshToken: 'rt',
      expiresIn: 86400,
    });
  });

  it('omits refreshToken when not present', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        id_token: 'idt',
        access_token: 'at',
      }),
    });

    const result = await exchangeAuth0Token('https://test.auth0.com', {}, mockFetch);

    expect(result).toEqual({
      ok: true,
      idToken: 'idt',
      accessToken: 'at',
    });
    expect(result.refreshToken).toBeUndefined();
  });
});
