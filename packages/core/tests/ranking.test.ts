import { describe, expect, it } from "vitest";
import type { ModelPrice, WorkloadInput } from "../src/index.js";
import { arbitrageSpread, blendedPrice, rankByMonthlyBill } from "../src/ranking.js";

function makePrice(overrides: Partial<ModelPrice> & Pick<ModelPrice, "provider">): ModelPrice {
  return {
    id: `model-${overrides.provider}`,
    canonicalName: "test-model",
    inputPricePerMToken: 1,
    outputPricePerMToken: 1,
    cacheReadPricePerMToken: 0.1,
    contextLength: 128_000,
    modalities: ["text"],
    supportsFunctionCalling: true,
    mode: "chat",
    ...overrides,
  };
}

const WORKLOAD: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

describe("blendedPrice", () => {
  it("weights input 3:1 against output", () => {
    const price = makePrice({
      provider: "anthropic",
      inputPricePerMToken: 3,
      outputPricePerMToken: 15,
    });
    expect(blendedPrice(price)).toBeCloseTo((3 * 3 + 15) / 4, 12);
  });

  it("equals the rate when input and output are equal", () => {
    expect(
      blendedPrice(makePrice({ provider: "x", inputPricePerMToken: 2, outputPricePerMToken: 2 })),
    ).toBe(2);
  });
});

describe("rankByMonthlyBill", () => {
  it("sorts hosts cheapest first", () => {
    const expensive = makePrice({
      provider: "a",
      inputPricePerMToken: 10,
      outputPricePerMToken: 30,
    });
    const cheap = makePrice({ provider: "b", inputPricePerMToken: 0.5, outputPricePerMToken: 1 });
    const mid = makePrice({ provider: "c", inputPricePerMToken: 2, outputPricePerMToken: 6 });

    const ranked = rankByMonthlyBill([expensive, cheap, mid], WORKLOAD);

    expect(ranked.map((r) => r.provider)).toEqual(["b", "c", "a"]);
    const costs = ranked.map((r) => r.totalMonthlyCost);
    expect(costs).toEqual([...costs].sort((x, y) => x - y));
  });

  it("breaks cost ties by provider name", () => {
    const zed = makePrice({ provider: "zed" });
    const alpha = makePrice({ provider: "alpha" });
    const mike = makePrice({ provider: "mike" });

    const ranked = rankByMonthlyBill([zed, mike, alpha], WORKLOAD);

    expect(ranked.map((r) => r.provider)).toEqual(["alpha", "mike", "zed"]);
  });

  it("returns an empty list for no hosts", () => {
    expect(rankByMonthlyBill([], WORKLOAD)).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const prices = [makePrice({ provider: "b" }), makePrice({ provider: "a" })];
    rankByMonthlyBill(prices, WORKLOAD);
    expect(prices.map((p) => p.provider)).toEqual(["b", "a"]);
  });
});

describe("arbitrageSpread", () => {
  it("reports 0% spread for a single host", () => {
    const spread = arbitrageSpread([makePrice({ provider: "only" })], WORKLOAD);

    expect(spread.spreadPercentage).toBe(0);
    expect(spread.hostCount).toBe(1);
    expect(spread.minMonthlyCost).toBe(spread.maxMonthlyCost);
    expect(spread.cheapestProvider).toBe("only");
  });

  it("computes the spread between cheapest and most expensive hosts", () => {
    const cheap = makePrice({ provider: "cheap", inputPricePerMToken: 1, outputPricePerMToken: 1 });
    const pricey = makePrice({
      provider: "pricey",
      inputPricePerMToken: 3,
      outputPricePerMToken: 1,
    });

    const spread = arbitrageSpread([pricey, cheap], WORKLOAD);

    expect(spread.cheapestProvider).toBe("cheap");
    expect(spread.hostCount).toBe(2);
    expect(spread.spreadPercentage).toBeCloseTo(
      ((spread.maxMonthlyCost - spread.minMonthlyCost) / spread.minMonthlyCost) * 100,
      9,
    );
    expect(spread.spreadPercentage).toBeGreaterThan(0);
  });

  it("compares blended rates when no workload is given", () => {
    const cheap = makePrice({ provider: "cheap", inputPricePerMToken: 1, outputPricePerMToken: 1 });
    const pricey = makePrice({
      provider: "pricey",
      inputPricePerMToken: 5,
      outputPricePerMToken: 5,
    });

    const spread = arbitrageSpread([pricey, cheap]);

    expect(spread.minMonthlyCost).toBeCloseTo(1, 12);
    expect(spread.maxMonthlyCost).toBeCloseTo(5, 12);
    expect(spread.spreadPercentage).toBeCloseTo(400, 9);
    expect(spread.cheapestProvider).toBe("cheap");
  });

  it("returns an empty spread for no hosts", () => {
    expect(arbitrageSpread([])).toEqual({
      minMonthlyCost: 0,
      maxMonthlyCost: 0,
      spreadPercentage: 0,
      hostCount: 0,
      cheapestProvider: undefined,
    });
  });
});
