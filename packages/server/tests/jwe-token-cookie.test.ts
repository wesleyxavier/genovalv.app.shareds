import { afterEach, describe, expect, it, vi } from 'vitest';
import { JweTokenCookieGateway } from '../src/infrastructure/security/jwe-token-cookie.gateway';

describe('JweTokenCookieGateway (T019)', () => {
  const key = '0'.repeat(64);
  const gateway = new JweTokenCookieGateway(key);
  const tokenSet = {
    accessToken: 'at',
    refreshToken: 'rt',
    accessExpiresAt: Date.now() + 3600000,
  };

  afterEach(() => { vi.useRealTimers(); });

  it('encrypts and decrypts a TokenSet', async () => {
    const encrypted = await gateway.encrypt(tokenSet);
    expect(encrypted).toBeDefined();
    expect(encrypted).not.toContain('accessToken');

    const decrypted = await gateway.decrypt(encrypted);
    expect(decrypted).toEqual(tokenSet);
  });

  it('returns null when token is tampered', async () => {
    const encrypted = await gateway.encrypt(tokenSet);
    const parts = encrypted.split('.');
    // Corrupt payload (middle part), not just signature
    const corruptedPayload = parts[1].slice(0, -1) + 'X';
    const tampered = parts[0] + '.' + corruptedPayload + '.' + parts[2];
    const result = await gateway.decrypt(tampered);
    expect(result).toBeNull();
  });

  it('returns null when decrypted with different key', async () => {
    const encrypted = await gateway.encrypt(tokenSet);
    const otherGateway = new JweTokenCookieGateway('1'.repeat(64));
    const result = await otherGateway.decrypt(encrypted);
    expect(result).toBeNull();
  });
});
