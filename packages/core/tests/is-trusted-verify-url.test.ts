import { describe, expect, it } from 'vitest';
import { isTrustedVerifyUrl } from '../src';

describe('isTrustedVerifyUrl (US1)', () => {
  it('accepts valid HTTPS URL with exact domain and verify path', () => {
    expect(
      isTrustedVerifyUrl('https://portal.genova.cloud/verify-email'),
    ).toBe(true);
  });

  it('accepts HTTPS URL with query parameters', () => {
    expect(
      isTrustedVerifyUrl(
        'https://portal.genova.cloud/verify-email?h=abc123&u=https%3A%2F%2Fapp.genova.cloud',
      ),
    ).toBe(true);
  });

  it('rejects http (not HTTPS)', () => {
    expect(
      isTrustedVerifyUrl('http://portal.genova.cloud/verify-email'),
    ).toBe(false);
  });

  it('rejects wrong domain', () => {
    expect(
      isTrustedVerifyUrl('https://evil.genova.cloud/verify-email'),
    ).toBe(false);
  });

  it('rejects similar-looking subdomain', () => {
    expect(
      isTrustedVerifyUrl('https://portal-genova.cloud/verify-email'),
    ).toBe(false);
  });

  it('rejects URL with @ character in query string', () => {
    expect(
      isTrustedVerifyUrl('https://portal.genova.cloud/verify-email?user@test.com'),
    ).toBe(false);
  });

  it('rejects URL with @ in hostname', () => {
    expect(
      isTrustedVerifyUrl('https://portal@genova.cloud/verify-email'),
    ).toBe(false);
  });

  it('rejects URL with explicit port', () => {
    expect(
      isTrustedVerifyUrl('https://portal.genova.cloud:8443/verify-email'),
    ).toBe(false);
  });

  it('rejects different path', () => {
    expect(
      isTrustedVerifyUrl('https://portal.genova.cloud/login'),
    ).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isTrustedVerifyUrl('')).toBe(false);
  });

  it('rejects non-URL strings', () => {
    expect(isTrustedVerifyUrl('not-a-url')).toBe(false);
  });

  it('rejects relative paths', () => {
    expect(isTrustedVerifyUrl('/verify-email')).toBe(false);
  });

  it('rejects URLs without path', () => {
    expect(isTrustedVerifyUrl('https://portal.genova.cloud')).toBe(false);
  });
});
