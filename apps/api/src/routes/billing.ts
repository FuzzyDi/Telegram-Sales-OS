import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const planLimits: Record<string, Record<string, number>> = {
  FREE: { stores_count: 1, staff_count: 1, offers_active_count: 10, orders_created: 30, messages_marketing_sent: 200, messages_system_sent: 800 },
  START: { stores_count: 1, staff_count: 3, offers_active_count: 300, orders_created: 300, messages_marketing_sent: 2000, messages_system_sent: 10000 },
  PRO: { stores_count: 2, staff_count: 10, offers_active_count: 2000, orders_created: 2000, messages_marketing_sent: 10000, messages_system_sent: 50000 },
  BUSINESS: { stores_count: 10, staff_count: 50, offers_active_count: 10000, orders_created: 10000, messages_marketing_sent: 50000, messages_system_sent: 150000 }
};

export async function billingRoutes(app: FastifyInstance) {
  app.get('/billing/plans', { preHandler: [app.authenticate] }, async () => Object.entries(planLimits).map(([code, limits]) => ({ code, limits })));

  app.get('/billing/subscription', { preHandler: [app.authenticate] }, async (req) => {
    const tenantId = (req.query as any).tenantId as string;
    return prisma.subscription.findFirst({ where: { tenantId }, orderBy: { startAt: 'desc' } });
  });

  app.get('/billing/usage', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ tenantId: z.string(), period: z.string().optional() }).parse(req.query);
    const period = q.period ?? new Date().toISOString().slice(0, 7).replace('-', '');
    const metrics = await prisma.usageCounter.findMany({ where: { tenantId: q.tenantId, periodYyyymm: period } });
    const tenant = await prisma.tenant.findUnique({ where: { id: q.tenantId } });
    const limits = planLimits[tenant?.planCode ?? 'FREE'];
    return { period, limits, metrics };
  });

  app.post('/billing/upgrade', { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({ tenantId: z.string(), planCode: z.enum(['START', 'PRO', 'BUSINESS']) }).parse(req.body);
    await prisma.tenant.update({ where: { id: body.tenantId }, data: { planCode: body.planCode } });
    await prisma.subscription.create({ data: { tenantId: body.tenantId, planCode: body.planCode, status: 'ACTIVE', startAt: new Date() } });
    return { upgraded: true };
  });

  app.post('/billing/buy-pack', { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({ tenantId: z.string(), period: z.string(), metricCode: z.enum(['messages_system_sent', 'messages_marketing_sent']), amount: z.number().int().positive() }).parse(req.body);
    const row = await prisma.usageCounter.upsert({
      where: { tenantId_periodYyyymm_metricCode: { tenantId: body.tenantId, periodYyyymm: body.period, metricCode: `${body.metricCode}_pack_bonus` } },
      update: { value: { increment: body.amount } },
      create: { tenantId: body.tenantId, periodYyyymm: body.period, metricCode: `${body.metricCode}_pack_bonus`, value: body.amount }
    });
    return { purchased: true, row };
  });
}
