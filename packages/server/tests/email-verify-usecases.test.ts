import type {
  IAuth0Gateway,
  IBaseAuthUserRepository,
  ISessionTokenGateway,
} from '@genovalv/core';
import { describe, expect, it, vi } from 'vitest';
import {
  PasswordLoginUseCase,
  ResolvePostLoginUseCase,
} from '../src/index';
import { evaluateEmailVerified } from '../src/application/use-cases/auth/evaluate-email-verified';

describe('PasswordLoginUseCase — email_not_verified (T005)', () => {
  it('returns 403 email_not_verified when password correct but email unverified', async () => {
    const auth0 = {
      loginWithPassword: vi.fn().mockResolvedValue({ ok: true, idToken: 'idt' }),
      verifyJwt: vi.fn().mockResolvedValue({
        sub: 'auth0|1', email: 'a@b.c', email_verified: false,
      }),
    } as unknown as IAuth0Gateway;

    const resolvePostLogin = {
      execute: vi.fn().mockResolvedValue({
        ok: false, reason: 'email_not_verified',
      }),
    } as unknown as ResolvePostLoginUseCase;

    const tokens = { sign: vi.fn().mockResolvedValue('jwt-tok') } as unknown as ISessionTokenGateway;
    const audit = { log: vi.fn() };

    const res = await new PasswordLoginUseCase(
      auth0, resolvePostLogin, tokens, audit,
    ).execute({ email: 'a@b.c', password: 'correct' });

    expect(res).toEqual({
      ok: false, statusCode: 403, message: 'email_not_verified',
    });
    expect(auth0.verifyJwt).toHaveBeenCalled();
    expect(resolvePostLogin.execute).toHaveBeenCalledWith(
      'auth0|1', 'a@b.c', false,
    );
  });

  it('returns 401 Invalid credentials when password wrong (no email leak)', async () => {
    const auth0 = {
      loginWithPassword: vi.fn().mockResolvedValue({
        ok: false, status: 400, errorBody: 'Invalid credentials',
      }),
    } as unknown as IAuth0Gateway;

    const resolvePostLogin = {
      execute: vi.fn(),
    } as unknown as ResolvePostLoginUseCase;

    const tokens = { sign: vi.fn() } as unknown as ISessionTokenGateway;
    const audit = { log: vi.fn() };

    const res = await new PasswordLoginUseCase(
      auth0, resolvePostLogin, tokens, audit,
    ).execute({ email: 'a@b.c', password: 'wrong' });

    expect(res).toEqual({
      ok: false, statusCode: 401, message: 'Invalid credentials',
    });
    expect(resolvePostLogin.execute).not.toHaveBeenCalled();
  });

  it('calls getUserEmailVerified when claims omit email_verified and DB says false', async () => {
    const auth0 = {
      loginWithPassword: vi.fn().mockResolvedValue({
        ok: true, idToken: 'idt', accessToken: 'act',
      }),
      verifyJwt: vi.fn().mockResolvedValue({
        sub: 'auth0|1', email: 'a@b.c',
      }),
      getUserEmailVerified: vi.fn().mockResolvedValue(false),
    } as unknown as IAuth0Gateway;

    const resolvePostLogin = {
      execute: vi.fn().mockResolvedValue({
        ok: false, reason: 'email_not_verified',
      }),
    } as unknown as ResolvePostLoginUseCase;

    const tokens = { sign: vi.fn() } as unknown as ISessionTokenGateway;
    const audit = { log: vi.fn() };

    const res = await new PasswordLoginUseCase(
      auth0, resolvePostLogin, tokens, audit,
    ).execute({ email: 'a@b.c', password: 'correct' });

    expect(res).toEqual({
      ok: false, statusCode: 403, message: 'email_not_verified',
    });
    expect(auth0.getUserEmailVerified).toHaveBeenCalledWith(
      'auth0|1', 'act',
    );
  });
});

describe('evaluateEmailVerified (T006)', () => {
  it('returns true when claims say email_verified', async () => {
    const auth0 = {} as unknown as IAuth0Gateway;
    const result = await evaluateEmailVerified(
      { sub: 'auth0|1', email: 'a@b.c', email_verified: true },
      auth0, 'auth0|1', 'act',
    );
    expect(result).toBe(true);
  });

  it('calls getUserEmailVerified when claims omit email_verified', async () => {
    const auth0 = {
      getUserEmailVerified: vi.fn().mockResolvedValue(true),
    } as unknown as IAuth0Gateway;
    const result = await evaluateEmailVerified(
      { sub: 'auth0|1', email: 'a@b.c' },
      auth0, 'auth0|1', 'act',
    );
    expect(result).toBe(true);
    expect(auth0.getUserEmailVerified).toHaveBeenCalledWith('auth0|1', 'act');
  });

  it('returns false when DB says email not verified', async () => {
    const auth0 = {
      getUserEmailVerified: vi.fn().mockResolvedValue(false),
    } as unknown as IAuth0Gateway;
    const result = await evaluateEmailVerified(
      { sub: 'auth0|1', email: 'a@b.c' },
      auth0, 'auth0|1', 'act',
    );
    expect(result).toBe(false);
  });

  it('returns true when DB says email verified', async () => {
    const auth0 = {
      getUserEmailVerified: vi.fn().mockResolvedValue(true),
    } as unknown as IAuth0Gateway;
    const result = await evaluateEmailVerified(
      { sub: 'auth0|1', email: 'a@b.c' },
      auth0, 'auth0|1', 'act',
    );
    expect(result).toBe(true);
  });

  it('keeps false when DB returns null', async () => {
    const auth0 = {
      getUserEmailVerified: vi.fn().mockResolvedValue(null),
    } as unknown as IAuth0Gateway;
    const result = await evaluateEmailVerified(
      { sub: 'auth0|1', email: 'a@b.c' },
      auth0, 'auth0|1', 'act',
    );
    expect(result).toBe(false);
  });

  it('skips DB call when claims already true', async () => {
    const auth0 = {
      getUserEmailVerified: vi.fn().mockResolvedValue(false),
    } as unknown as IAuth0Gateway;
    const result = await evaluateEmailVerified(
      { sub: 'auth0|1', email: 'a@b.c', email_verified: true },
      auth0, 'auth0|1', 'act',
    );
    expect(result).toBe(true);
    expect(auth0.getUserEmailVerified).not.toHaveBeenCalled();
  });
});
