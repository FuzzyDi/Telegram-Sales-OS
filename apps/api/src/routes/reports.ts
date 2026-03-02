import { FastifyInstance } from 'fastify';
import { OrderStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

export async function reportsRoutes(app: FastifyInstance) {
  app.get('/reports/daily', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ storeId: z.string(), date: z.string() }).parse(req.query);
    const from = new Date(`${q.date}T00:00:00+05:00`);
    const to = new Date(`${q.date}T23:59:59+05:00`);

    const orders = await prisma.order.findMany({ where: { storeId: q.storeId, createdAt: { gte: from, lte: to } } });
    const revenue = orders.filter((o) => o.status === OrderStatus.COMPLETED).reduce((s, o) => s + o.finalSum, 0);
    return {
      orders_placed: orders.length,
      orders_completed: orders.filter((o) => o.status === OrderStatus.COMPLETED).length,
      revenue,
      average_order_value: orders.length ? Math.round(revenue / Math.max(1, orders.length)) : 0,
      cancellations_count: orders.filter((o) => o.status === OrderStatus.CANCELLED).length
    };
  });

  app.get('/reports/weekly', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ storeId: z.string(), weekStart: z.string() }).parse(req.query);
    const from = new Date(`${q.weekStart}T00:00:00+05:00`);
    const to = new Date(from);
    to.setDate(to.getDate() + 6);
    to.setHours(23, 59, 59, 999);
    const orders = await prisma.order.count({ where: { storeId: q.storeId, createdAt: { gte: from, lte: to } } });
    const completed = await prisma.order.count({ where: { storeId: q.storeId, status: 'COMPLETED', createdAt: { gte: from, lte: to } } });
    return { orders_placed: orders, orders_completed: completed };
  });

  app.get('/reports/top-products', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ storeId: z.string() }).parse(req.query);
    const items = await prisma.orderItem.findMany({
      where: { order: { storeId: q.storeId } },
      select: { titleSnapshot: true, qtyConfirmed: true, unitPriceSnapshot: true }
    });
    const map = new Map<string, { qty: number; revenue: number }>();
    for (const i of items) {
      const row = map.get(i.titleSnapshot) ?? { qty: 0, revenue: 0 };
      row.qty += i.qtyConfirmed;
      row.revenue += i.qtyConfirmed * i.unitPriceSnapshot;
      map.set(i.titleSnapshot, row);
    }
    return Array.from(map.entries()).map(([title, v]) => ({ title, qty: v.qty, revenue: v.revenue })).sort((a, b) => b.qty - a.qty).slice(0, 10);
  });

  app.get('/reports/customers', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ storeId: z.string() }).parse(req.query);
    const orders = await prisma.order.findMany({ where: { storeId: q.storeId }, select: { customerId: true } });
    const counts = new Map<string, number>();
    for (const o of orders) counts.set(o.customerId, (counts.get(o.customerId) ?? 0) + 1);
    let newCustomers = 0;
    let returning = 0;
    for (const c of counts.values()) {
      if (c > 1) returning += 1;
      else newCustomers += 1;
    }
    return { new_customers: newCustomers, returning_customers: returning };
  });
}
