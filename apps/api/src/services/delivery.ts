export type QuoteInput = {
  scope: 'LOCAL' | 'NATIONAL' | 'INTERNATIONAL';
  zoneFee?: number;
  minFreeOver?: number;
  orderItemsSum: number;
  manualFee?: number;
};

export function calculateDeliveryQuote(input: QuoteInput): number | null {
  if (input.manualFee !== undefined) return input.manualFee;
  if (input.scope === 'LOCAL') {
    if (!input.zoneFee) return null;
    if (input.minFreeOver && input.orderItemsSum >= input.minFreeOver) return 0;
    return input.zoneFee;
  }
  return null;
}
