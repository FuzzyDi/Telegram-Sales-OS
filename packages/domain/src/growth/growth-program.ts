import { GrowthLevelCode } from '../model/enums.js';

export interface GrowthMetrics {
  completed_orders_total: number;
  completed_orders_60d: number;
  unique_customers_total: number;
  unique_customers_60d: number;
  repeat_customers_total: number;
}

export interface GrowthEvaluationResult {
  eligibleLevel: GrowthLevelCode;
  nextLevel: GrowthLevelCode | null;
  reason: string;
}

const order: GrowthLevelCode[] = [
  GrowthLevelCode.START,
  GrowthLevelCode.LAUNCH,
  GrowthLevelCode.GROWTH,
  GrowthLevelCode.SCALE,
  GrowthLevelCode.PARTNER
];

export function evaluateGrowthEligibility(metrics: GrowthMetrics, adminScaleApproved = false): GrowthEvaluationResult {
  if (adminScaleApproved || metrics.completed_orders_60d >= 200 || metrics.unique_customers_60d >= 100) {
    return { eligibleLevel: GrowthLevelCode.SCALE, nextLevel: GrowthLevelCode.PARTNER, reason: 'scale_threshold' };
  }

  if (
    (metrics.completed_orders_total >= 50 && metrics.unique_customers_total >= 20) ||
    metrics.repeat_customers_total >= 10
  ) {
    return { eligibleLevel: GrowthLevelCode.GROWTH, nextLevel: GrowthLevelCode.SCALE, reason: 'growth_threshold' };
  }

  if (metrics.completed_orders_total >= 10 || metrics.unique_customers_total >= 10) {
    return { eligibleLevel: GrowthLevelCode.LAUNCH, nextLevel: GrowthLevelCode.GROWTH, reason: 'launch_threshold' };
  }

  return { eligibleLevel: GrowthLevelCode.START, nextLevel: GrowthLevelCode.LAUNCH, reason: 'default_start' };
}

export function resolveNoAutoDowngrade(current: GrowthLevelCode, eligible: GrowthLevelCode): GrowthLevelCode {
  return order.indexOf(eligible) > order.indexOf(current) ? eligible : current;
}
