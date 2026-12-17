export const TOKENS_PER_MILLION = 1_000_000 as const;

/** Converts a per-token USD rate to USD per 1M tokens. */
export function perTokenToPerM(rate: number): number {
  return rate * TOKENS_PER_MILLION;
}

/** Returns the USD cost of `tokens` at a USD-per-1M-tokens rate. */
export function perMToTokens(perM: number, tokens: number): number {
  return (perM * tokens) / TOKENS_PER_MILLION;
}

const TOKEN_SHORTHAND_PATTERN = /^(\d+\.?\d*|\.\d+)\s*([km])?$/i;
const TOKEN_SHORTHAND_EXPONENT: Record<string, number> = { "": 0, k: 3, m: 6 };

/**
 * Parses a token count such as `2500`, `"2.5K"` or `"1M"` into an absolute token count.
 * Returns `null` for negative, non-finite, or malformed input.
 */
export function parseTokenShorthand(input: string | number): number | null {
  if (typeof input === "number") {
    return Number.isFinite(input) && input >= 0 ? input : null;
  }

  const match = TOKEN_SHORTHAND_PATTERN.exec(input.trim());
  if (!match) return null;

  const mantissa = match[1] ?? "";
  const exponent = TOKEN_SHORTHAND_EXPONENT[(match[2] ?? "").toLowerCase()] ?? 0;
  const value = Number(`${mantissa}e${exponent}`);
  return Number.isFinite(value) ? value : null;
}
