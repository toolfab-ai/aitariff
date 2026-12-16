export const TOKENS_PER_MILLION = 1_000_000 as const;

/** Converts a per-token USD rate to USD per 1M tokens. */
export function perTokenToPerM(rate: number): number {
  return rate * TOKENS_PER_MILLION;
}

/** Returns the USD cost of `tokens` at a USD-per-1M-tokens rate. */
export function perMToTokens(perM: number, tokens: number): number {
  return (perM * tokens) / TOKENS_PER_MILLION;
}
