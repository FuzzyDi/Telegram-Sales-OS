import { DeliveryMethod, DeliveryScope, OrderStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { canTransition } from './status-machine';
import { assertCanCreateOrder, incrementUsage } from './plan-limits';

export async function createOrder(input: {
  tenantId: string;
  storeId: string;
  customerId: string;
  fulfillmentScope: DeliveryScope;
  fulfillmentMethod: DeliveryMethod;
  items: Array<{ skuId: string; title: string; unitPrice: number; qty: number }>;
  deliveryFee?: number;
  loyaltyRedeemAmount?: number;
}) {
  const period = new Date().toISOString().slice(0, 7).replace('-', '');
  await assertCanCreateOrder(input.tenantId, period);

  const itemsSum = input.items.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const finalSum = itemsSum + (input.deliveryFee ?? 0) - (input.loyaltyRedeemAmount ?? 0);

  const order = await prisma.order.create({
    data: {
      tenantId: input.tenantId,
      storeId: input.storeId,
      customerId: input.customerId,
      fulfillmentScope: input.fulfillmentScope,
      fulfillmentMethod: input.fulfillmentMethod,
      itemsSum,
      deliveryFee: input.deliveryFee ?? 0,
      loyaltyRedeemAmount: input.loyaltyRedeemAmount ?? 0,
      finalSum,
      items: {
        create: input.items.map((item) => ({
          skuId: item.skuId,
          titleSnapshot: item.title,
          unitPriceSnapshot: item.unitPrice,
          qtyOrdered: item.qty,
          qtyConfirmed: item.qty
        }))
      },
      events: { create: { type: 'ORDER_PLACED', payloadJson: { items: input.items.length } } }
    },
    include: { items: true }
  });

  await incrementUsage(input.tenantId, period, 'orders_created', 1);
  return order;
}

export async function transitionOrder(orderId: string, to: OrderStatus, actorUserId?: string, payloadJson?: Prisma.JsonValue) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }
  if (!canTransition(order.status, to)) {
    throw new Error(`INVALID_TRANSITION:${order.status}:${to}`);
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({ where: { id: orderId }, data: { status: to } });
    await tx.orderEvent.create({
      data: {
        orderId,
        type: `ORDER_${to}`,
        actorUserId,
        payloadJson: payloadJson ?? {}
      }
    });
    return updated;
  });
}
