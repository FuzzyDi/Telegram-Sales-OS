import { OrderStatus } from '@prisma/client';

const transitions: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ['ACCEPTED', 'CANCELLED', 'EXPIRED'],
  ACCEPTED: ['PICKING', 'CANCELLED'],
  PICKING: ['READY', 'NEEDS_CONFIRMATION', 'CANCELLED'],
  NEEDS_CONFIRMATION: ['PICKING', 'CANCELLED'],
  READY: ['OUT_FOR_DELIVERY', 'DELIVERED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: ['COMPLETED', 'NEEDS_CONFIRMATION'],
  COMPLETED: [],
  CANCELLED: [],
  EXPIRED: []
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return transitions[from].includes(to);
}
