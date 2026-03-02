import { describe, it, expect } from 'vitest';
import { planLimits } from '../apps/api/src/services/plan-limits';

describe('plan limits matrix', () => {
  it('has required plans', () => {
    expect(Object.keys(planLimits)).toEqual(['FREE', 'START', 'PRO', 'BUSINESS']);
  });

  it('has hard order + grace values', () => {
    expect(planLimits.FREE.orders_created).toBe(30);
    expect(planLimits.FREE.orders_created_grace).toBe(20);
  });
});
