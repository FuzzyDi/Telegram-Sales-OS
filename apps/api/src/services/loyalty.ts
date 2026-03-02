export function earnPoints(itemsSum: number, earnRate: number, minOrder = 0): number {
  if (itemsSum < minOrder) return 0;
  return Math.floor((itemsSum / 1000) * earnRate);
}

export function redeemCap(itemsSum: number, maxPercent: number): number {
  return Math.floor((itemsSum * maxPercent) / 100);
}
