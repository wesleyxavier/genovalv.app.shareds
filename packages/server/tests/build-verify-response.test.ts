import { describe, expect, it } from 'vitest';
import {
  buildVerifyResponse,
  VERIFY_SECURITY_HEADERS,
} from '../src/infrastructure/http/build-verify-response';

describe('buildVerifyResponse (T009)', () => {
  it('returns success body with redirectUrl', () => {
    const { body, headers } = buildVerifyResponse(
      true, 'verified', 'https://app.genova.cloud/dashboard',
    );

    expect(body).toEqual({
      ok: true,
      code: 'verified',
      redirectUrl: 'https://app.genova.cloud/dashboard',
    });
  });

  it('returns error body without redirectUrl', () => {
    const { body, headers } = buildVerifyResponse(
      false, 'verify_failed',
    );

    expect(body).toEqual({
      ok: false,
      code: 'verify_failed',
    });
    expect('redirectUrl' in body).toBe(false);
  });

  it('includes security headers', () => {
    const { headers } = buildVerifyResponse(false, 'verify_failed');

    expect(headers).toEqual(VERIFY_SECURITY_HEADERS);
    expect(headers['Cache-Control']).toBe('no-store');
    expect(headers['Referrer-Policy']).toBe('no-referrer');
  });

  it('never includes sensitive data in body', () => {
    const { body } = buildVerifyResponse(
      false, 'verify_failed',
      'https://portal.genova.cloud/verify-email?u=https%3A%2F%2Fsecret.app',
    );

    const json = JSON.stringify(body);
    expect(json).not.toContain('secret.app');
    expect(json).not.toContain('portal.genova.cloud');
  });
});
