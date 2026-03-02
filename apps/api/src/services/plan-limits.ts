import { prisma } from '../lib/prisma';

export const planLimits: Record<string, Record<string, number>> = {
  FREE: { stores_count: 1, staff_count: 1, offers_active_count: 10, orders_created: 30, orders_created_grace: 20 },
  START: { stores_count: 1, staff_count: 3, offers_active_count: 300, orders_created: 300, orders_created_grace: 20 },
  PRO: { stores_count: 2, staff_count: 10, offers_active_count: 2000, orders_created: 2000, orders_created_grace: 20 },
  BUSINESS: { stores_count: 10, staff_count: 50, offers_active_count: 10000, orders_created: 10000, orders_created_grace: 20 }
};

export async function getTenantLimits(tenantId: string) {
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { planCode: true } });
  return planLimits[tenant?.planCode ?? 'FREE'];
}

export async function assertCanCreateStore(tenantId: string) {
  const limits = await getTenantLimits(tenantId);
  const current = await prisma.store.count({ where: { tenantId } });
  if (current >= limits.stores_count) throw new Error('LIMIT_STORES_EXCEEDED');
}

export async function assertCanCreateStaff(tenantId: string) {
  const limits = await getTenantLimits(tenantId);
  const current = await prisma.user.count({ where: { tenantId, isActive: true } });
  if (current >= limits.staff_count) throw new Error('LIMIT_STAFF_EXCEEDED');
}

export async function assertCanCreateOrder(tenantId: string, period: string) {
  const limits = await getTenantLimits(tenantId);
  const metric = await prisma.usageCounter.findUnique({ where: { tenantId_periodYyyymm_metricCode: { tenantId, periodYyyymm: period, metricCode: 'orders_created' } } });
  const value = metric?.value ?? 0;
  const hard = limits.orders_created + limits.orders_created_grace;
  if (value >= hard) throw new Error('LIMIT_ORDERS_HARD_EXCEEDED');
  return { inGrace: value >= limits.orders_created };
}

export async function incrementUsage(tenantId: string, period: string, metricCode: string, by = 1) {
  return prisma.usageCounter.upsert({
    where: { tenantId_periodYyyymm_metricCode: { tenantId, periodYyyymm: period, metricCode } },
    update: { value: { increment: by } },
    create: { tenantId, periodYyyymm: period, metricCode, value: by }
  });
}
