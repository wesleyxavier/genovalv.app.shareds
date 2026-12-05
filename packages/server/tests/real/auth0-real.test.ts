import { describe, expect, it } from 'vitest';
import { Auth0Gateway } from '../../src/infrastructure/auth0/auth0.gateway';

const RUN_REAL = process.env.AUTH0_REAL_TEST === '1' || process.env.AUTH0_REAL_TEST === 'true';

describe.skipIf(!RUN_REAL)('Auth0 Real E2E (T040)', () => {
  it('fails clearly when required Auth0 credentials are missing', () => {
    const domain = process.env.AUTH0_DOMAIN;
    const clientId = process.env.AUTH0_CLIENT_ID;
    const clientSecret = process.env.AUTH0_CLIENT_SECRET;
    if (!domain || !clientId || !clientSecret) {
      throw new Error('AUTH0_REAL_TEST enabled but AUTH0_DOMAIN/CLIENT_ID/CLIENT_SECRET missing');
    }
    const gw = new Auth0Gateway({ domain, clientId, clientSecret });
    expect(gw).toBeDefined();
  });
});
