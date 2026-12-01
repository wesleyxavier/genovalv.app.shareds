import { describe, expect, it } from 'vitest';
import type { IEmailVerificationRepository } from '../src';

describe('IEmailVerificationRepository (T004)', () => {
  it('exports a findByHash method returning Promise<{ userId; expiresAt } | null>', async () => {
    const repo: IEmailVerificationRepository = {
      findByHash: async (hash: string) => {
        if (!hash) return null;
        return { userId: 'u1', expiresAt: new Date(Date.now() + 86400000) };
      },
      markVerified: async () => true,
      issueNewHash: async () => {},
    };

    const result = await repo.findByHash('valid-hash');
    expect(result).toEqual({
      userId: 'u1',
      expiresAt: expect.any(Date),
    });

    const missing = await repo.findByHash('');
    expect(missing).toBeNull();
  });

  it('exports a markVerified method returning Promise<boolean>', async () => {
    const repo: IEmailVerificationRepository = {
      findByHash: async () => null,
      markVerified: async () => true,
      issueNewHash: async () => {},
    };

    const success = await repo.markVerified('u1', 'h1');
    expect(success).toBe(true);
  });

  it('exports an issueNewHash method returning Promise<void>', async () => {
    const repo: IEmailVerificationRepository = {
      findByHash: async () => null,
      markVerified: async () => false,
      issueNewHash: async () => {},
    };

    const result = repo.issueNewHash('u1', 'h2', new Date());
    await expect(result).resolves.toBeUndefined();
  });
});
