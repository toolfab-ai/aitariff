import { describe, expectTypeOf, it } from "vitest";
import {
  CATALOG_SCHEMA_VERSION,
  type Catalog,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadCostBreakdown,
  type WorkloadInput,
} from "../src/index.js";

describe("canonical types", () => {
  it("ModelPrice has the required fields with correct types", () => {
    expectTypeOf<ModelPrice>().toEqualTypeOf<{
      id: string;
      canonicalName: string;
      provider: string;
      inputPricePerMToken: number;
      outputPricePerMToken: number;
      cacheReadPricePerMToken: number;
      cacheWritePricePerMToken?: number;
      contextLength: number;
      modalities: string[];
      supportsFunctionCalling: boolean;
      mode: string;
    }>();
  });

  it("cacheWritePricePerMToken is optional", () => {
    expectTypeOf<ModelPrice>().toHaveProperty("cacheWritePricePerMToken");
    expectTypeOf<Pick<ModelPrice, "cacheWritePricePerMToken">>().toEqualTypeOf<{
      cacheWritePricePerMToken?: number;
    }>();
  });

  it("Catalog wraps versioned models", () => {
    expectTypeOf<Catalog>().toEqualTypeOf<{
      schemaVersion: number;
      generatedAt: string;
      models: ModelPrice[];
    }>();
  });

  it("CATALOG_SCHEMA_VERSION is the literal 1", () => {
    expectTypeOf(CATALOG_SCHEMA_VERSION).toEqualTypeOf<1>();
  });

  it("WorkloadInput requires core fields and leaves post-MVP fields optional", () => {
    expectTypeOf<WorkloadInput>().toEqualTypeOf<{
      requestsPerMonth: number;
      inputTokens: number;
      outputTokens: number;
      cacheHitRate: number;
      batchOffloadRate?: number;
      reasoningMultiplier?: number;
    }>();
  });

  it("WorkloadCostBreakdown exposes each cost term", () => {
    expectTypeOf<WorkloadCostBreakdown>().toEqualTypeOf<{
      uncachedInputCost: number;
      cachedInputCost: number;
      cacheWriteCost: number;
      outputCost: number;
      totalCost: number;
    }>();
  });

  it("WorkloadBillResult links a model to its breakdown", () => {
    expectTypeOf<WorkloadBillResult>().toEqualTypeOf<{
      modelId: string;
      provider: string;
      breakdown: WorkloadCostBreakdown;
      totalMonthlyCost: number;
    }>();
  });
});
