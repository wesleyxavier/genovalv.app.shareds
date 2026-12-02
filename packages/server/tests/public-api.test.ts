import { describe, expect, it } from 'vitest';
import * as server from '../src/index';

describe('@genovalv/server public API (0.9.0)', () => {
  it.each([
    'PasswordLoginUseCase',
    'VerifyEmailUseCase',
    'ResendVerificationEmailUseCase',
    'RefreshSessionUseCase',
    'JweTokenCookieGateway',
    'buildTokenCookieHeaders',
    'buildVerifyResponse',
    'Auth0Gateway',
  ])('exports %s for the apps', (name) => {
    expect((server as Record<string, unknown>)[name]).toBeTypeOf('function');
  });
});
