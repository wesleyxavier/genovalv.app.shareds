import { describe, expect, it, vi } from 'vitest';
import type { AppSetupContext, IAuth0Gateway } from '@genovalv/core';
import { verifyAppSetupLogin } from '../src/application/use-cases/auth/verify-app-setup-login';

const NS = 'https://genova.example/';
const expected: AppSetupContext = {
  appSetupId: 'setup-1',
  appSetupSecret: 'secret-1',
  environment: 'production',
  claimsNamespace: NS,
};

function makeAuth0(metadata: Record<string, unknown> | null): IAuth0Gateway {
  return {
    getUserMetadata: vi.fn().mockResolvedValue(metadata),
  } as unknown as IAuth0Gateway;
}

describe('verifyAppSetupLogin (T023)', () => {
  it('succeeds directly when all claims are present', async () => {
    const auth0 = makeAuth0(null);
    const claims = {
      [`${NS}app_setup_id`]: 'setup-1',
      [`${NS}app_setup_secret`]: 'secret-1',
      [`${NS}environment`]: 'production',
    };
    const res = await verifyAppSetupLogin(auth0, claims, 'auth0|1', expected);
    expect(res.ok).toBe(true);
    expect(auth0.getUserMetadata).not.toHaveBeenCalled();
  });

  it('fetches metadata when only app_setup_secret is missing from claims', async () => {
    const auth0 = makeAuth0({
      appMetadata: {
        app_setup_id: 'setup-1',
        app_setup_secret: 'secret-1',
        environment: 'production',
      },
      userMetadata: {},
    });
    const claims = {
      [`${NS}app_setup_id`]: 'setup-1',
      [`${NS}environment`]: 'production',
    };
    const res = await verifyAppSetupLogin(auth0, claims, 'auth0|1', expected);
    expect(res.ok).toBe(true);
    expect(auth0.getUserMetadata).toHaveBeenCalledWith('auth0|1');
  });

  it('rejects when metadata also lacks matching app_setup_secret', async () => {
    const auth0 = makeAuth0({ appMetadata: { app_setup_secret: 'wrong' }, userMetadata: {} });
    const claims = {
      [`${NS}app_setup_id`]: 'setup-1',
      [`${NS}environment`]: 'production',
    };
    const res = await verifyAppSetupLogin(auth0, claims, 'auth0|1', expected);
    expect(res.ok).toBe(false);
  });
});
