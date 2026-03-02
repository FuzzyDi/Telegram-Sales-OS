import { DeliveryMethod, DeliveryScope, OrderStatus, ShipmentStatus } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { calculateDeliveryQuote } from '../services/delivery';
import { createOrder, transitionOrder } from '../services/order-service';

const actionMap: Record<string, OrderStatus> = {
  accept: 'ACCEPTED',
  'start-picking': 'PICKING',
  'customer-confirm': 'PICKING',
  'mark-ready': 'READY',
  handoff: 'OUT_FOR_DELIVERY',
  delivered: 'DELIVERED',
  complete: 'COMPLETED',
  cancel: 'CANCELLED'
};

export async function orderRoutes(app: FastifyInstance) {
  app.post('/orders', { preHandler: [app.authenticate] }, async (req, reply) => {
    const body = z.object({
      tenantId: z.string(),
      storeId: z.string(),
      customerId: z.string(),
      fulfillmentScope: z.nativeEnum(DeliveryScope),
      fulfillmentMethod: z.nativeEnum(DeliveryMethod),
      deliveryFee: z.number().int().optional(),
      loyaltyRedeemAmount: z.number().int().optional(),
      items: z.array(z.object({ skuId: z.string(), title: z.string(), unitPrice: z.number().int(), qty: z.number().int().positive() })).min(1)
    }).parse(req.body);

    try {
      const order = await createOrder(body);
      return reply.code(201).send(order);
    } catch (error: any) {
      return reply.badRequest(error.message);
    }
  });

  app.get('/orders/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const order = await prisma.order.findUnique({ where: { id }, include: { items: true, events: true, shipment: true } });
    if (!order) return reply.notFound('order not found');
    return order;
  });

  app.post('/orders/:id/propose-changes', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return transitionOrder(id, 'NEEDS_CONFIRMATION');
  });

  for (const [action, status] of Object.entries(actionMap)) {
    app.post(`/orders/:id/${action}`, { preHandler: [app.authenticate] }, async (req, reply) => {
      const { id } = req.params as { id: string };
      try {
        const updated = await transitionOrder(id, status, (req.user as any)?.sub);
        return { action, status: updated.status };
      } catch (error: any) {
        return reply.badRequest(error.message);
      }
    });
  }

  app.post('/delivery/quote', { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({
      scope: z.enum(['LOCAL', 'NATIONAL', 'INTERNATIONAL']),
      zoneFee: z.number().int().optional(),
      minFreeOver: z.number().int().optional(),
      orderItemsSum: z.number().int(),
      manualFee: z.number().int().optional()
    }).parse(req.body);
    return { fee: calculateDeliveryQuote(body) };
  });

  app.put('/stores/:id/delivery-policy', { preHandler: [app.authenticate] }, async () => ({ updated: true }));
  app.get('/delivery-zones', { preHandler: [app.authenticate] }, async (req) => {
    const { storeId } = req.query as { storeId: string };
    return prisma.deliveryZone.findMany({ where: { storeId, isActive: true } });
  });
  app.post('/delivery-zones', { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({ storeId: z.string(), name: z.string(), feeAmount: z.number().int(), etaMin: z.number().int(), etaMax: z.number().int() }).parse(req.body);
    return prisma.deliveryZone.create({ data: body });
  });

  app.post('/orders/:id/shipments', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ storeId: z.string(), scope: z.nativeEnum(DeliveryScope), method: z.nativeEnum(DeliveryMethod) }).parse(req.body);
    return prisma.shipment.create({ data: { orderId: id, ...body } });
  });
  app.post('/shipments/:id/pack', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ weightGrams: z.number().int(), declaredValue: z.number().int(), feeAmount: z.number().int().optional() }).parse(req.body);
    return prisma.shipment.update({ where: { id }, data: { ...body, status: 'PACKED' } });
  });
  app.post('/shipments/:id/handoff', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ trackingNumber: z.string(), trackingUrl: z.string().optional() }).parse(req.body);
    const shipment = await prisma.shipment.update({ where: { id }, data: { ...body, status: 'HANDED_TO_CARRIER' } });
    await transitionOrder(shipment.orderId, 'OUT_FOR_DELIVERY');
    return shipment;
  });
  app.post('/shipments/:id/status', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ status: z.nativeEnum(ShipmentStatus) }).parse(req.body);
    const shipment = await prisma.shipment.update({ where: { id }, data: { status: body.status } });
    if (body.status === 'DELIVERED') {
      await transitionOrder(shipment.orderId, 'DELIVERED');
    }
    return shipment;
  });
  app.put('/shipments/:id/customs', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ contentsType: z.string(), contentsDescription: z.string(), totalValue: z.number().int() }).parse(req.body);
    return prisma.customsDeclaration.upsert({
      where: { shipmentId: id },
      update: body,
      create: { shipmentId: id, ...body }
    });
  });

  app.post('/payments/webhook/:provider', async (req, reply) => {
    const { provider } = req.params as { provider: string };
    const body = z.object({ providerPaymentId: z.string(), orderId: z.string(), status: z.string(), amount: z.number().int() }).parse(req.body);
    try {
      const payment = await prisma.payment.create({ data: { provider, ...body } });
      return { ok: true, paymentId: payment.id };
    } catch {
      return reply.code(200).send({ ok: true, duplicate: true });
    }
  });

  app.get('/stores/:id/loyalty-program', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return prisma.loyaltyProgram.findUnique({ where: { storeId: id } });
  });
  app.put('/stores/:id/loyalty-program', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ enabled: z.boolean(), earnRate: z.number().int(), redeemMaxPercent: z.number().int() }).parse(req.body);
    return prisma.loyaltyProgram.upsert({ where: { storeId: id }, update: body, create: { storeId: id, ...body } });
  });
  app.get('/customers/:id/loyalty-balance', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const aggr = await prisma.loyaltyLedger.aggregate({ where: { customerId: id }, _sum: { pointsDelta: true } });
    return { points: aggr._sum.pointsDelta ?? 0 };
  });
  app.get('/customers/:id/loyalty-ledger', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return prisma.loyaltyLedger.findMany({ where: { customerId: id }, orderBy: { createdAt: 'desc' } });
  });
}
