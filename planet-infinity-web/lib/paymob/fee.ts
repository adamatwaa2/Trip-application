/** Paymob's customer fee is calculated in EGP piasters on the server and previewed in the UI. */
export const PAYMOB_FEE_BASIS_POINTS = 250;

export function paymobChargeBreakdown(basePiasters: number) {
  if (!Number.isSafeInteger(basePiasters) || basePiasters < 0) {
    throw new RangeError("A valid payment amount is required.");
  }
  const feePiasters = Math.round((basePiasters * PAYMOB_FEE_BASIS_POINTS) / 10_000);
  const totalPiasters = basePiasters + feePiasters;
  if (!Number.isSafeInteger(totalPiasters)) throw new RangeError("The payment amount is too large.");
  return { basePiasters, feePiasters, totalPiasters };
}

export function paymobFeeEgp(baseEgp: number) {
  if (!Number.isFinite(baseEgp) || baseEgp < 0) throw new RangeError("A valid payment amount is required.");
  return paymobChargeBreakdown(Math.round(baseEgp * 100)).feePiasters / 100;
}
