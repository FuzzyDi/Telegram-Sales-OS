import { describe, expect, it } from 'vitest';
import { GrowthLevelCode } from '../model/enums.js';
import { evaluateGrowthEligibility, resolveNoAutoDowngrade } from './growth-program.js';

describe('growth program', () => {
  it('upgrades to launch on first thresholds', () => {
    const result = evaluateGrowthEligibility({
      completed_orders_total: 10,
      completed_orders_60d: 9,
      unique_customers_total: 7,
      unique_customers_60d: 7,
      repeat_customers_total: 1
    });

    expect(result.eligibleLevel).toBe(GrowthLevelCode.LAUNCH);
  });

  it('never auto-downgrades', () => {
    const stable = resolveNoAutoDowngrade(GrowthLevelCode.GROWTH, GrowthLevelCode.LAUNCH);
    expect(stable).toBe(GrowthLevelCode.GROWTH);
  });
});
