// Coin rates — keep in sync with mirza-bot `messages.pricing` and
// `apps/bots/common/pricing.py`.
export const COINS_PER_UNIT = 1.2;

export const CALCULATOR_KINDS = {
  stt: { max: 180, defaultAmount: 5 },
  ocr: { max: 200, defaultAmount: 10 },
  link: { max: 50, defaultAmount: 3 },
};

/** Clamp a raw input to a whole number within [0, max]. */
export function clampAmount(value, max) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

/** Coins needed for `amount` units, rounded up to whole coins. */
export function estimateCoins(amount) {
  if (!amount || amount <= 0) return 0;
  // Round to 6 places first so 5 * 1.2 (=6.000000000000001) does not become 7.
  return Math.ceil(Number((amount * COINS_PER_UNIT).toFixed(6)));
}
