import { describe, expect, it } from 'vitest';
import {
  buildTokenCookieHeaders,
  reassembleTokenCookie,
} from '../src/infrastructure/http/build-token-cookie-headers';

describe('buildTokenCookieHeaders (T020)', () => {
  const smallToken = 'a'.repeat(2500);
  const mediumToken = 'b'.repeat(4000);
  const largeToken = 'c'.repeat(8000);
  const oversizedToken = 'd'.repeat(11000);

  it('returns single cookie when token fits (~2.5 KB)', () => {
    const result = buildTokenCookieHeaders(smallToken);
    expect(result['set-cookie'].length).toBe(1);
    expect(result['set-cookie'][0]).toContain('genova_tokens=');
    expect(result['set-cookie'][0]).toContain('HttpOnly');
    expect(result['set-cookie'][0]).toContain('SameSite=Lax');
  });

  it('splits into multiple cookies when token exceeds 3.5 KB (~4 KB)', () => {
    const result = buildTokenCookieHeaders(mediumToken);
    expect(result['set-cookie'].length).toBe(2);
    expect(result['set-cookie'][0]).toContain('genova_tokens.0=');
    expect(result['set-cookie'][1]).toContain('genova_tokens.1=');
  });

  it('splits into three cookies for ~8 KB token', () => {
    const result = buildTokenCookieHeaders(largeToken);
    expect(result['set-cookie'].length).toBe(3);
  });

  it('throws explicit error when token requires more than 3 cookies', () => {
    expect(() => buildTokenCookieHeaders(oversizedToken)).toThrow(
      'Token exceeds maximum of 3 cookie chunks',
    );
  });

  it('reassembles single and chunked cookies back to original token', () => {
    expect(reassembleTokenCookie({ genova_tokens: smallToken })).toBe(smallToken);
    expect(
      reassembleTokenCookie({
        'genova_tokens.0': mediumToken.slice(0, 3584),
        'genova_tokens.1': mediumToken.slice(3584),
      }),
    ).toBe(mediumToken);
    expect(
      reassembleTokenCookie({
        'genova_tokens.0': largeToken.slice(0, 3584),
        'genova_tokens.1': largeToken.slice(3584, 7168),
        'genova_tokens.2': largeToken.slice(7168),
      }),
    ).toBe(largeToken);
  });

  it('returns null when cookies are missing or incomplete', () => {
    expect(reassembleTokenCookie({})).toBeNull();
    expect(reassembleTokenCookie({ 'genova_tokens.1': 'abc' })).toBeNull();
  });

  it('supports custom name and path', () => {
    const result = buildTokenCookieHeaders(smallToken, { name: 'custom', path: '/auth' });
    expect(result['set-cookie'][0]).toContain('custom=');
    expect(result['set-cookie'][0]).toContain('Path=/auth');
  });

  it('omits Secure flag when secure is false', () => {
    const result = buildTokenCookieHeaders(smallToken, { secure: false });
    expect(result['set-cookie'][0]).not.toContain('Secure');
  });
});
