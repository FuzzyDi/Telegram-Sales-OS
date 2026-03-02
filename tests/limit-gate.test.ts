import { describe, it, expect } from 'vitest';
import { limitGate } from '../apps/api/src/services/billing';

describe('limit gate', () => {
  it('returns grace mode', () => {
    expect(limitGate('orders', 30, 10, 35, 20).mode).toBe('grace');
  });

  it('blocks after grace', () => {
    expect(limitGate('orders', 50, 10, 35, 20).allowed).toBe(false);
  });
});
