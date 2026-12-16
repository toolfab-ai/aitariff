import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { computeMonthlyBill } from "../src/calculator.js";
import { type ModelPrice, ModelPriceSchema, type WorkloadInput } from "../src/index.js";

interface GoldenFixture {
  metadata: { verifiedAt: string; sources: Record<string, string> };
  prices: ModelPrice[];
}

const FIXTURE_PATH = join(
  dirname(fileURLToPath(import.meta.url)),
  "fixtures",
  "golden-prices.json",
);
const fixture = JSON.parse(readFileSync(FIXTURE_PATH, "utf8")) as GoldenFixture;

const CHATBOT: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

/** Hand-computed bill: per-request token counts times monthly requests, priced per 1M tokens. */
function manualBill(price: ModelPrice, workload: WorkloadInput) {
  const cachedTokens = workload.requestsPerMonth * workload.inputTokens * workload.cacheHitRate;
  const uncachedTokens =
    workload.requestsPerMonth * workload.inputTokens * (1 - workload.cacheHitRate);
  const outputTokens = workload.requestsPerMonth * workload.outputTokens;
  const uncachedInputCost = (uncachedTokens / 1_000_000) * price.inputPricePerMToken;
  const cachedInputCost = (cachedTokens / 1_000_000) * price.cacheReadPricePerMToken;
  const outputCost = (outputTokens / 1_000_000) * price.outputPricePerMToken;
  return {
    uncachedInputCost,
    cachedInputCost,
    outputCost,
    totalCost: uncachedInputCost + cachedInputCost + outputCost,
  };
}

describe("golden pricing fixtures", () => {
  it("every fixture entry is a valid ModelPrice", () => {
    for (const price of fixture.prices) {
      expect(ModelPriceSchema.safeParse(price).success).toBe(true);
    }
  });

  it("every fixture provider has a documented source URL", () => {
    for (const price of fixture.prices) {
      expect(fixture.metadata.sources[price.id]).toMatch(/^https:\/\//);
    }
    expect(fixture.metadata.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it.each(fixture.prices.map((price) => [price.id, price] as const))(
    "%s matches the manual chatbot bill",
    (_id, price) => {
      const actual = computeMonthlyBill(price, CHATBOT);
      const expected = manualBill(price, CHATBOT);

      expect(actual.breakdown.uncachedInputCost).toBeCloseTo(expected.uncachedInputCost, 10);
      expect(actual.breakdown.cachedInputCost).toBeCloseTo(expected.cachedInputCost, 10);
      expect(actual.breakdown.outputCost).toBeCloseTo(expected.outputCost, 10);
      expect(actual.breakdown.cacheWriteCost).toBe(0);
      expect(actual.totalMonthlyCost).toBeCloseTo(expected.totalCost, 10);
    },
  );

  it("Claude 3.5 Sonnet chatbot bill is $96.90", () => {
    const sonnet = fixture.prices.find((p) => p.id === "anthropic/claude-3-5-sonnet");
    expect(sonnet).toBeDefined();
    if (!sonnet) return;
    expect(computeMonthlyBill(sonnet, CHATBOT).totalMonthlyCost).toBeCloseTo(96.9, 10);
  });
});
