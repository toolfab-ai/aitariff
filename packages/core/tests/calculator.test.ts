import { describe, expect, it } from "vitest";
import { computeMonthlyBill } from "../src/calculator.js";
import type { ModelPrice, WorkloadInput } from "../src/index.js";

const SONNET: ModelPrice = {
  id: "anthropic/claude-3-5-sonnet",
  canonicalName: "claude-3.5-sonnet",
  provider: "anthropic",
  inputPricePerMToken: 3,
  outputPricePerMToken: 15,
  cacheReadPricePerMToken: 0.3,
  contextLength: 200_000,
  modalities: ["text"],
  supportsFunctionCalling: true,
  mode: "chat",
};

const CHATBOT: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

describe("computeMonthlyBill", () => {
  it("matches the golden chatbot preset bill", () => {
    const result = computeMonthlyBill(SONNET, CHATBOT);

    expect(result.breakdown.uncachedInputCost).toBeCloseTo(36, 9);
    expect(result.breakdown.cachedInputCost).toBeCloseTo(0.9, 9);
    expect(result.breakdown.cacheWriteCost).toBe(0);
    expect(result.breakdown.outputCost).toBeCloseTo(60, 9);
    expect(result.breakdown.totalCost).toBeCloseTo(96.9, 9);
    expect(result.totalMonthlyCost).toBe(result.breakdown.totalCost);
  });

  it("reports the model id and provider", () => {
    const result = computeMonthlyBill(SONNET, CHATBOT);

    expect(result.modelId).toBe(SONNET.id);
    expect(result.provider).toBe(SONNET.provider);
  });

  it("equals naive input plus output cost at 0% cache hit rate", () => {
    const result = computeMonthlyBill(SONNET, { ...CHATBOT, cacheHitRate: 0 });
    const naiveInput = (10_000 * 1500 * 3) / 1_000_000;
    const naiveOutput = (10_000 * 400 * 15) / 1_000_000;

    expect(result.breakdown.cachedInputCost).toBe(0);
    expect(result.breakdown.uncachedInputCost).toBeCloseTo(naiveInput, 9);
    expect(result.totalMonthlyCost).toBeCloseTo(naiveInput + naiveOutput, 9);
  });

  it("keeps cache write cost at 0 for MVP even when the price defines a write rate", () => {
    const priced: ModelPrice = { ...SONNET, cacheWritePricePerMToken: 3.75 };
    const result = computeMonthlyBill(priced, CHATBOT);

    expect(result.breakdown.cacheWriteCost).toBe(0);
  });

  it("accepts the 95% cache hit rate upper bound", () => {
    const result = computeMonthlyBill(SONNET, { ...CHATBOT, cacheHitRate: 0.95 });

    expect(result.breakdown.uncachedInputCost).toBeCloseTo((10_000 * 75 * 3) / 1e6, 9);
  });

  it("throws when requestsPerMonth is not positive", () => {
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, requestsPerMonth: 0 })).toThrow(
      RangeError,
    );
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, requestsPerMonth: -1 })).toThrow(
      RangeError,
    );
  });

  it("throws when cacheHitRate is outside 0 to 0.95", () => {
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, cacheHitRate: -0.01 })).toThrow(
      RangeError,
    );
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, cacheHitRate: 0.96 })).toThrow(
      RangeError,
    );
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, cacheHitRate: 1 })).toThrow(RangeError);
  });

  it("throws when token counts are negative", () => {
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, inputTokens: -1 })).toThrow(RangeError);
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, outputTokens: -1 })).toThrow(RangeError);
  });

  it("throws on NaN inputs instead of returning NaN", () => {
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, requestsPerMonth: Number.NaN })).toThrow(
      RangeError,
    );
    expect(() => computeMonthlyBill(SONNET, { ...CHATBOT, cacheHitRate: Number.NaN })).toThrow(
      RangeError,
    );
  });
});
