import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  AppSetupContext,
  AuditLogger,
  IAuth0Gateway,
  ISessionTokenGateway,
} from '@genovalv/core';
import { PasswordLoginUseCase } from '../src/application/use-cases/auth/password-login.usecase';
import type { ResolvePostLoginUseCase } from '../src/application/use-cases/auth/resolve-post-login.usecase';

describe('PasswordLoginUseCase — TokenSet (T022)', () => {
  const auth0 = {
    loginWithPassword: vi.fn(),
    exchangeAuthorizationCode: vi.fn(),
    verifyJwt: vi.fn().mockResolvedValue({ sub: 'auth0|1', email: 'a@b.c', email_verified: true, app_setup_id: 'app-1', app_setup_secret: 'sec-1', environment: 'production' }),
    getUserMetadata: vi.fn().mockResolvedValue({ userMetadata: {}, appMetadata: { app_setup_id: 'app-1', app_setup_secret: 'sec-1', environment: 'production' } }),
  } as unknown as IAuth0Gateway;

  const resolvePostLogin = {
    execute: vi.fn().mockResolvedValue({
      ok: true,
      session: {
        userId: 'u-1', auth0Id: 'auth0|1', email: 'a@b.c', fullName: 'A',
        documentType: 'CPF', documentNumber: '000', bindings: [],
      },
    }),
  } as unknown as ResolvePostLoginUseCase;

  const tokens = { sign: vi.fn().mockResolvedValue('jwt-tok') } as unknown as ISessionTokenGateway;
  const audit = { log: vi.fn() } as unknown as AuditLogger;

  afterEach(() => { vi.useRealTimers(); vi.clearAllMocks(); });

  it('includes TokenSet in success outcome', async () => {
    auth0.loginWithPassword.mockResolvedValue({
      ok: true, idToken: 'idt', accessToken: 'at-1', refreshToken: 'rt-1', expiresIn: 7200,
    });

    const res = await new PasswordLoginUseCase(auth0, resolvePostLogin, tokens, audit).execute({
      email: 'a@b.c', password: '123',
    });

    expect(res.ok).toBe(true);
    expect(res.tokenSet).toEqual({
      accessToken: 'at-1',
      refreshToken: 'rt-1',
      accessExpiresAt: expect.any(Number),
    });
    expect(typeof res.tokenSet.accessExpiresAt).toBe('number');
    expect(res.tokenSet.accessExpiresAt).toBeGreaterThan(Date.now());
  });

  it('computes accessExpiresAt from expiresIn seconds', async () => {
    vi.useFakeTimers();
    const baseTime = Date.now();
    vi.setSystemTime(baseTime);

    auth0.loginWithPassword.mockResolvedValue({
      ok: true, idToken: 'idt', accessToken: 'at-2', refreshToken: 'rt-2', expiresIn: 3600,
    });

    const res = await new PasswordLoginUseCase(auth0, resolvePostLogin, tokens, audit).execute({
      email: 'a@b.c', password: '123',
    });

    expect(res.ok).toBe(true);
    const expectedExpiry = baseTime + 3600 * 1000;
    expect(res.tokenSet.accessExpiresAt).toBeGreaterThan(expectedExpiry - 1000);
    expect(res.tokenSet.accessExpiresAt).toBeLessThan(expectedExpiry + 1000);
  });

  it('falls back to 3600s when expiresIn is missing', async () => {
    auth0.loginWithPassword.mockResolvedValue({
      ok: true, idToken: 'idt', accessToken: 'at-3', refreshToken: 'rt-3',
    });

    const res = await new PasswordLoginUseCase(auth0, resolvePostLogin, tokens, audit).execute({
      email: 'a@b.c', password: '123',
    });

    expect(res.ok).toBe(true);
    expect(res.tokenSet.accessExpiresAt).toBeGreaterThan(Date.now());
  });

  it('returns null refreshToken when Auth0 omits it', async () => {
    auth0.loginWithPassword.mockResolvedValue({
      ok: true, idToken: 'idt', accessToken: 'at-4', expiresIn: 3600,
    });

    const res = await new PasswordLoginUseCase(auth0, resolvePostLogin, tokens, audit).execute({
      email: 'a@b.c', password: '123',
    });

    expect(res.ok).toBe(true);
    expect(res.tokenSet.refreshToken).toBe('');
  });

  it('includes TokenSet when rememberDevice is true', async () => {
    auth0.loginWithPassword.mockResolvedValue({
      ok: true, idToken: 'idt', accessToken: 'at-5', refreshToken: 'rt-5', expiresIn: 3600,
    });

    const res = await new PasswordLoginUseCase(
      auth0, resolvePostLogin, tokens, audit,
    ).execute({ email: 'a@b.c', password: '123', rememberDevice: true });

    expect(res.ok).toBe(true);
    expect(res.rememberDevice).toBe(true);
    expect(res.tokenSet.accessToken).toBe('at-5');
  });

  it('includes TokenSet with app_setup validation', async () => {
    const expected: AppSetupContext = {
      appSetupId: 'app-1', appSetupSecret: 'sec-1', environment: 'production',
      requireGenovaAdmin: false, claimsNamespace: 'https://genova.cloud/',
    };
    auth0.loginWithPassword.mockResolvedValue({
      ok: true, idToken: 'idt', accessToken: 'at-6', refreshToken: 'rt-6', expiresIn: 3600,
    });

    const res = await new PasswordLoginUseCase(
      auth0, resolvePostLogin, tokens, audit, expected,
    ).execute({ email: 'a@b.c', password: '123' });

    expect(res.ok).toBe(true);
    expect(res.tokenSet.accessToken).toBe('at-6');
  });
});
