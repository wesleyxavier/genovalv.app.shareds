import { describe, expect, it } from 'vitest';
import { buildTokenCookieHeaders } from '../src/infrastructure/http/build-token-cookie-headers';

describe('buildTokenCookieHeaders (T020)', () => {
  const smallToken = 'a'.repeat(1000);
  const mediumToken = 'b'.repeat(4000);
  const largeToken = 'c'.repeat(8000);

  it('returns single cookie when token fits', () => {
    const result = buildTokenCookieHeaders(smallToken);
    expect(result['set-cookie'].length).toBe(1);
    expect(result['set-cookie'][0]).toContain('genova_tokens=');
    expect(result['set-cookie'][0]).toContain('HttpOnly');
    expect(result['set-cookie'][0]).toContain('SameSite=Lax');
  });

  it('splits into multiple cookies when token exceeds 3.5 KB', () => {
    const result = buildTokenCookieHeaders(mediumToken);
    expect(result['set-cookie'].length).toBe(2);
    expect(result['set-cookie'][0]).toContain('genova_tokens.0=');
    expect(result['set-cookie'][1]).toContain('genova_tokens.1=');
  });

  it('splits into three cookies for ~8 KB token', () => {
    const result = buildTokenCookieHeaders(largeToken);
    expect(result['set-cookie'].length).toBe(3);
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
