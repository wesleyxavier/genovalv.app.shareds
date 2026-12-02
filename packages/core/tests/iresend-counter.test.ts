import { describe, expect, it } from 'vitest';
import type { IResendCounter } from '../src';

describe('IResendCounter (T004)', () => {
  it('exports a tryConsume method returning Promise<boolean>', async () => {
    const counter: IResendCounter = {
      tryConsume: async (_userId: string, _now: Date) => true,
    };

    const allowed = await counter.tryConsume('u1', new Date());
    expect(allowed).toBe(true);
  });

  it('returns false when limit is exceeded', async () => {
    const counter: IResendCounter = {
      tryConsume: async () => false,
    };

    const denied = await counter.tryConsume('u1', new Date());
    expect(denied).toBe(false);
  });

  it('accepts userId and now as parameters', async () => {
    let recorded: { userId: string; now: Date } | null = null;
    const counter: IResendCounter = {
      tryConsume: async (userId, now) => {
        recorded = { userId, now };
        return true;
      },
    };

    const testUserId = 'user-123';
    const testNow = new Date('2026-06-15T10:30:00Z');
    await counter.tryConsume(testUserId, testNow);

    expect(recorded).not.toBeNull();
    expect(recorded!.userId).toBe(testUserId);
    expect(recorded!.now).toEqual(testNow);
  });
});
