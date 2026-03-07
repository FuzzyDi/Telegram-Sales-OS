import { CommercialPlanCode, FeatureCode, GrowthLevelCode, StoreOperatingMode } from '../model/enums.js';

export interface AccessInput {
  growthLevel: GrowthLevelCode;
  operatingMode: StoreOperatingMode;
  planCode?: CommercialPlanCode;
  manualAllow?: FeatureCode[];
  earlyAdopterBonus?: FeatureCode[];
}

export interface FeatureAccessResolution {
  allowed: boolean;
  source: 'growth' | 'plan' | 'manual_override' | 'early_adopter' | 'denied';
  reason: string;
}

const growthAccess: Record<GrowthLevelCode, FeatureCode[]> = {
  START: [FeatureCode.BASIC_CATALOG, FeatureCode.CART_CHECKOUT],
  LAUNCH: [FeatureCode.BASIC_CATALOG, FeatureCode.CART_CHECKOUT, FeatureCode.ANALYTICS_BASIC],
  GROWTH: [FeatureCode.BASIC_CATALOG, FeatureCode.CART_CHECKOUT, FeatureCode.ANALYTICS_BASIC, FeatureCode.LOYALTY_PROGRAM],
  SCALE: [FeatureCode.BASIC_CATALOG, FeatureCode.CART_CHECKOUT, FeatureCode.ANALYTICS_BASIC, FeatureCode.LOYALTY_PROGRAM, FeatureCode.PROMO_CODES],
  PARTNER: Object.values(FeatureCode)
};

const planAccess: Record<CommercialPlanCode, FeatureCode[]> = {
  FREE_CORE: [FeatureCode.BASIC_CATALOG, FeatureCode.CART_CHECKOUT],
  GROWTH: [FeatureCode.BASIC_CATALOG, FeatureCode.CART_CHECKOUT, FeatureCode.ANALYTICS_BASIC],
  BUSINESS: [FeatureCode.BASIC_CATALOG, FeatureCode.CART_CHECKOUT, FeatureCode.ANALYTICS_BASIC, FeatureCode.LOYALTY_PROGRAM, FeatureCode.PROMO_CODES],
  SCALE_PLUS: Object.values(FeatureCode),
  PARTNER_CUSTOM: Object.values(FeatureCode),
  ENTERPRISE_CUSTOM: Object.values(FeatureCode)
};

export function resolveFeatureAccess(input: AccessInput, feature: FeatureCode): FeatureAccessResolution {
  if (input.manualAllow?.includes(feature)) {
    return { allowed: true, source: 'manual_override', reason: 'admin_override' };
  }

  if (input.earlyAdopterBonus?.includes(feature)) {
    return { allowed: true, source: 'early_adopter', reason: 'early_adopter_benefit' };
  }

  if ([StoreOperatingMode.BETA_GROWTH, StoreOperatingMode.HYBRID, StoreOperatingMode.PARTNER_OVERRIDE].includes(input.operatingMode)) {
    if (growthAccess[input.growthLevel].includes(feature)) {
      return { allowed: true, source: 'growth', reason: `growth_level_${input.growthLevel}` };
    }
  }

  if ([StoreOperatingMode.COMMERCIAL, StoreOperatingMode.HYBRID, StoreOperatingMode.PARTNER_OVERRIDE].includes(input.operatingMode) && input.planCode) {
    if (planAccess[input.planCode].includes(feature)) {
      return { allowed: true, source: 'plan', reason: `plan_${input.planCode}` };
    }
  }

  return { allowed: false, source: 'denied', reason: 'not_unlocked' };
}
