import { describe, expect, it } from 'vitest';
import { CommercialPlanCode, FeatureCode, GrowthLevelCode, StoreOperatingMode } from '../model/enums.js';
import { resolveFeatureAccess } from './access-engine.js';

describe('access engine', () => {
  it('resolves growth mode features', () => {
    const r = resolveFeatureAccess(
      { growthLevel: GrowthLevelCode.GROWTH, operatingMode: StoreOperatingMode.BETA_GROWTH },
      FeatureCode.LOYALTY_PROGRAM
    );

    expect(r.allowed).toBe(true);
    expect(r.source).toBe('growth');
  });

  it('resolves hybrid from plan', () => {
    const r = resolveFeatureAccess(
      {
        growthLevel: GrowthLevelCode.LAUNCH,
        operatingMode: StoreOperatingMode.HYBRID,
        planCode: CommercialPlanCode.SCALE_PLUS
      },
      FeatureCode.WEBHOOKS
    );

    expect(r.allowed).toBe(true);
    expect(r.source).toBe('plan');
  });
});
