import { describe, expect, it } from "vitest";
import { validateCacheHitRate } from "../src/calculator.js";
import { parseTokenShorthand } from "../src/units.js";

describe("parseTokenShorthand", () => {
  it("expands K and M suffixes", () => {
    expect(parseTokenShorthand("2.5K")).toBe(2500);
    expect(parseTokenShorthand("1M")).toBe(1_000_000);
    expect(parseTokenShorthand("0.5M")).toBe(500_000);
  });

  it("is case-insensitive and trims whitespace", () => {
    expect(parseTokenShorthand("  2.5k ")).toBe(2500);
    expect(parseTokenShorthand("1m")).toBe(1_000_000);
  });

  it("parses plain integers and numbers", () => {
    expect(parseTokenShorthand("500")).toBe(500);
    expect(parseTokenShorthand(2500)).toBe(2500);
    expect(parseTokenShorthand(0)).toBe(0);
  });

  it("returns null for invalid formats", () => {
    expect(parseTokenShorthand("abc")).toBeNull();
    expect(parseTokenShorthand("")).toBeNull();
    expect(parseTokenShorthand("2.5X")).toBeNull();
    expect(parseTokenShorthand("1..5K")).toBeNull();
  });

  it("returns null for negative values", () => {
    expect(parseTokenShorthand("-5k")).toBeNull();
    expect(parseTokenShorthand(-1)).toBeNull();
  });

  it("returns null for non-finite numbers", () => {
    expect(parseTokenShorthand(Number.NaN)).toBeNull();
    expect(parseTokenShorthand(Number.POSITIVE_INFINITY)).toBeNull();
  });
});

describe("validateCacheHitRate", () => {
  it.each([0, 0.2, 0.95])("accepts %s", (ratio) => {
    expect(validateCacheHitRate(ratio)).toEqual({ valid: true });
  });

  it.each([1.5, -0.1, Number.NaN])("rejects %s with a message", (ratio) => {
    const result = validateCacheHitRate(ratio);
    expect(result.valid).toBe(false);
    expect(result.error).toBe("Cache hit ratio must be between 0 and 0.95");
  });
});
