import { describe, it, expect } from 'vitest';
import { earnPoints, redeemCap } from '../apps/api/src/services/loyalty';

describe('loyalty', () => {
  it('earns points on formula', () => {
    expect(earnPoints(100000, 10)).toBe(1000);
  });
  it('caps redeem by percent', () => {
    expect(redeemCap(200000, 20)).toBe(40000);
  });
});
