import { describe, it, expect } from 'vitest';

describe('webhook idempotency', () => {
  it('keys by provider+provider_payment_id', () => {
    const seen = new Set<string>();
    const key = (p: string, id: string) => `${p}:${id}`;
    seen.add(key('tg', 'abc'));
    expect(seen.has(key('tg', 'abc'))).toBe(true);
  });
});
