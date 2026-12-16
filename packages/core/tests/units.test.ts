import { describe, expect, it } from "vitest";
import { perMToTokens, perTokenToPerM } from "../src/units.js";

describe("perTokenToPerM", () => {
  it("converts standard per-token rates", () => {
    expect(perTokenToPerM(0.000003)).toBeCloseTo(3, 10);
    expect(perTokenToPerM(0.000015)).toBeCloseTo(15, 10);
  });

  it("keeps precision for tiny rates", () => {
    expect(Math.abs(perTokenToPerM(1.5e-7) - 0.15)).toBeLessThan(1e-12);
  });

  it("returns zero for a zero rate", () => {
    expect(perTokenToPerM(0)).toBe(0);
  });
});

describe("perMToTokens", () => {
  it("computes the cost of a token count at a standard rate", () => {
    expect(perMToTokens(3, 1_000_000)).toBe(3);
    expect(perMToTokens(3, 500_000)).toBe(1.5);
  });

  it("computes the cost of tiny rates without losing precision", () => {
    expect(Math.abs(perMToTokens(0.15, 1_000_000) - 0.15)).toBeLessThan(1e-12);
  });

  it("returns zero for zero rate or zero tokens", () => {
    expect(perMToTokens(0, 1_000_000)).toBe(0);
    expect(perMToTokens(15, 0)).toBe(0);
  });
});

describe("round trip", () => {
  it("sums 1,000 tiny per-token rates accurately", () => {
    let perTokenSum = 0;
    for (let i = 0; i < 1000; i++) {
      perTokenSum += 1.5e-7;
    }
    expect(Math.abs(perTokenToPerM(perTokenSum) - 150)).toBeLessThan(1e-9);
  });

  it("matches the per-token cost of a single token", () => {
    const rate = 2.5e-6;
    expect(Math.abs(perMToTokens(perTokenToPerM(rate), 1) - rate)).toBeLessThan(1e-18);
  });
});
