´^Çimport { CompactEncrypt, compactDecrypt } from 'jose';
import type { TokenSet } from '@genovalv/core';

const ALGORITHM = 'dir';
const ENCRYPTION = 'A256GCM';
const MAX_KEY_BYTES = 32;

export class JweTokenCookieGateway {
  private readonly key: Uint8Array;

  constructor(secretKey: string) {
    const raw = new TextEncoder().encode(secretKey);
    this.key = raw.slice(0, MAX_KEY_BYTES);
  }

  async encrypt(tokenSet: TokenSet): Promise<string> {
    const encrypted = await new CompactEncrypt(
      new TextEncoder().encode(JSON.stringify(tokenSet)),
    )
      .setProtectedHeader({ alg: ALGORITHM, enc: ENCRYPTION })
      .encrypt(this.key);
    return encrypted;
  }

  async decrypt(token: string): Promise<TokenSet | null> {
    try {
      const { plaintext } = await compactDecrypt(token, this.key);
      return JSON.parse(new TextDecoder().decode(plaintext)) as TokenSet;
    } catch {
      return null;
    }
  }
}
