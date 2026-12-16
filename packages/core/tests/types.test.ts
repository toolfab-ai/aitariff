import { describe, expect, it } from "vitest";
import type {
  CATALOG_SCHEMA_VERSION,
  Catalog,
  ModelPrice,
  WorkloadBillResult,
  WorkloadCostBreakdown,
  WorkloadInput,
} from "../src/index.js";

function assertSameType<A, B>(_aToB: (val: A) => B, _bToA: (val: B) => A): void {}

describe("canonical types", () => {
  it("ModelPrice has the required fields with correct types", () => {
    assertSameType<
      ModelPrice,
      {
        id: string;
        canonicalName: string;
        provider: string;
        inputPricePerMToken: number;
        outputPricePerMToken: number;
        cacheReadPricePerMToken: number;
        cacheWritePricePerMToken?: number | undefined;
        contextLength: number;
        modalities: string[];
        supportsFunctionCalling: boolean;
        mode: string;
      }
    >(
      (val) => val,
      (val) => val,
    );
  });

  it("cacheWritePricePerMToken is optional", () => {
    const priceWithCacheWrite: ModelPrice = {
      id: "test",
      canonicalName: "test",
      provider: "test",
      inputPricePerMToken: 1,
      outputPricePerMToken: 2,
      cacheReadPricePerMToken: 0.5,
      cacheWritePricePerMToken: 0.75,
      contextLength: 4096,
      modalities: ["text"],
      supportsFunctionCalling: true,
      mode: "chat",
    };
    const priceWithoutCacheWrite: ModelPrice = {
      id: "test-no-write",
      canonicalName: "test",
      provider: "test",
      inputPricePerMToken: 1,
      outputPricePerMToken: 2,
      cacheReadPricePerMToken: 0.5,
      contextLength: 4096,
      modalities: ["text"],
      supportsFunctionCalling: true,
      mode: "chat",
    };
    expect(priceWithCacheWrite.cacheWritePricePerMToken).toBe(0.75);
    expect(priceWithoutCacheWrite.cacheWritePricePerMToken).toBeUndefined();
  });

  it("Catalog wraps versioned models", () => {
    assertSameType<
      Catalog,
      {
        schemaVersion: number;
        generatedAt: string;
        models: ModelPrice[];
      }
    >(
      (val) => val,
      (val) => val,
    );
  });

  it("CATALOG_SCHEMA_VERSION is the literal 1", () => {
    const version: typeof CATALOG_SCHEMA_VERSION = 1;
    expect(version).toBe(1);
  });

  it("WorkloadInput requires core fields and leaves post-MVP fields optional", () => {
    assertSameType<
      WorkloadInput,
      {
        requestsPerMonth: number;
        inputTokens: number;
        outputTokens: number;
        cacheHitRate: number;
        batchOffloadRate?: number | undefined;
        reasoningMultiplier?: number | undefined;
      }
    >(
      (val) => val,
      (val) => val,
    );
  });

  it("WorkloadCostBreakdown exposes each cost term", () => {
    assertSameType<
      WorkloadCostBreakdown,
      {
        uncachedInputCost: number;
        cachedInputCost: number;
        cacheWriteCost: number;
        outputCost: number;
        totalCost: number;
      }
    >(
      (val) => val,
      (val) => val,
    );
  });

  it("WorkloadBillResult links a model to its breakdown", () => {
    assertSameType<
      WorkloadBillResult,
      {
        modelId: string;
        provider: string;
        breakdown: WorkloadCostBreakdown;
        totalMonthlyCost: number;
      }
    >(
      (val) => val,
      (val) => val,
    );
  });
});
