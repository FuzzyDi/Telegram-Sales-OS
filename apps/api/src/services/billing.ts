export type Limits = Record<string, number>;

export function limitGate(metric: string, current: number, inc: number, limit: number, grace = 0) {
  const next = current + inc;
  if (next <= limit) return { allowed: true, mode: 'normal' };
  if (next <= limit + grace) return { allowed: true, mode: 'grace' };
  return { allowed: false, mode: 'blocked' };
}

export function systemMessageAllowed(templateCode: string, exceeded: boolean): boolean {
  if (!exceeded) return true;
  return ['ORDER_READY', 'ORDER_DELIVERED', 'ORDER_CANCELLED'].includes(templateCode);
}

export function validateMessagePurpose(purpose: 'SYSTEM'|'MARKETING', hasOrderRef: boolean): boolean {
  if (purpose === 'MARKETING') return true;
  return hasOrderRef;
}
