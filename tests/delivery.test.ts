import { describe, it, expect } from 'vitest';
import { calculateDeliveryQuote } from '../apps/api/src/services/delivery';

describe('delivery quote', () => {
  it('uses local zone fee', () => {
    expect(calculateDeliveryQuote({ scope: 'LOCAL', zoneFee: 20000, orderItemsSum: 50000 })).toBe(20000);
  });

  it('free over threshold', () => {
    expect(calculateDeliveryQuote({ scope: 'LOCAL', zoneFee: 20000, orderItemsSum: 120000, minFreeOver: 100000 })).toBe(0);
  });
});
