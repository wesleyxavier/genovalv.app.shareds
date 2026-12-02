import { describe, expect, it } from 'vitest';
import { AUTH0_VERIFY_EMAIL_PATHS, isTrustedVerifyUrl } from '../src/domain/validators/is-trusted-verify-url';

const OPTIONS = { domain: 'genova-dev.us.auth0.com', paths: AUTH0_VERIFY_EMAIL_PATHS };
const TICKET = 'https://genova-dev.us.auth0.com/u/email-verification?ticket=abc123#';

describe('isTrustedVerifyUrl (US1)', () => {
  it('accepts the Auth0 ticket URL of the configured domain and an expected path', () => {
    expect(isTrustedVerifyUrl(TICKET, OPTIONS)).toBe(true);
  });

  it('accepts the classic verification path', () => {
    expect(isTrustedVerifyUrl('https://genova-dev.us.auth0.com/lo/verify_email?ticket=abc', OPTIONS)).toBe(true);
  });

  it('compares the domain case-insensitively', () => {
    expect(isTrustedVerifyUrl(TICKET, { ...OPTIONS, domain: 'GENOVA-DEV.us.auth0.com' })).toBe(true);
  });

  it('accepts a configured domain written with a scheme or trailing slash', () => {
    expect(isTrustedVerifyUrl(TICKET, { ...OPTIONS, domain: 'https://genova-dev.us.auth0.com/' })).toBe(true);
  });

  it('rejects http (not HTTPS)', () => {
    expect(isTrustedVerifyUrl(TICKET.replace('https', 'http'), OPTIONS)).toBe(false);
  });

  it('rejects another domain', () => {
    expect(isTrustedVerifyUrl('https://evil.example.com/u/email-verification?ticket=abc', OPTIONS)).toBe(false);
  });

  it('rejects a look-alike or sub domain', () => {
    expect(isTrustedVerifyUrl('https://genova-dev.us.auth0.com.evil.com/u/email-verification', OPTIONS)).toBe(false);
    expect(isTrustedVerifyUrl('https://x.genova-dev.us.auth0.com/u/email-verification', OPTIONS)).toBe(false);
  });

  it('rejects credentials in the authority', () => {
    expect(isTrustedVerifyUrl('https://genova-dev.us.auth0.com@evil.com/u/email-verification', OPTIONS)).toBe(false);
    expect(isTrustedVerifyUrl('https://user:pw@genova-dev.us.auth0.com/u/email-verification', OPTIONS)).toBe(false);
  });

  it('rejects an explicit port', () => {
    expect(isTrustedVerifyUrl('https://genova-dev.us.auth0.com:8443/u/email-verification', OPTIONS)).toBe(false);
  });

  it('rejects a path that is not expected', () => {
    expect(isTrustedVerifyUrl('https://genova-dev.us.auth0.com/login', OPTIONS)).toBe(false);
    expect(isTrustedVerifyUrl('https://genova-dev.us.auth0.com', OPTIONS)).toBe(false);
  });

  it('rejects empty, non-string, non-URL and relative values', () => {
    expect(isTrustedVerifyUrl('', OPTIONS)).toBe(false);
    expect(isTrustedVerifyUrl(undefined as unknown as string, OPTIONS)).toBe(false);
    expect(isTrustedVerifyUrl('not-a-url', OPTIONS)).toBe(false);
    expect(isTrustedVerifyUrl('/u/email-verification', OPTIONS)).toBe(false);
  });

  it('rejects everything when the domain or the path list is empty (fail closed)', () => {
    expect(isTrustedVerifyUrl(TICKET, { ...OPTIONS, domain: '' })).toBe(false);
    expect(isTrustedVerifyUrl(TICKET, { ...OPTIONS, paths: [] })).toBe(false);
  });
});
