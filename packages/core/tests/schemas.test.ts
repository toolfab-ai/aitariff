import type { z } from "zod";
import { describe, expect, expectTypeOf, it } from "vitest";
import {
  type Catalog,
  CatalogSchema,
  type ModelPrice,
  ModelPriceSchema,
  type WorkloadInput,
  WorkloadInputSchema,
} from "../src/index.js";

const validModel = {
  id: "openai/gpt-4o",
  canonicalName: "gpt-4o",
  provider: "openai",
  inputPricePerMToken: 2.5,
  outputPricePerMToken: 10,
  cacheReadPricePerMToken: 1.25,
  contextLength: 128000,
  modalities: ["text", "image"],
  supportsFunctionCalling: true,
  mode: "chat",
};

const validWorkload = {
  requestsPerMonth: 100000,
  inputTokens: 1200,
  outputTokens: 300,
  cacheHitRate: 0.5,
};

describe("ModelPriceSchema", () => {
  it("accepts a valid model without cacheWritePricePerMToken", () => {
    expect(ModelPriceSchema.safeParse(validModel).success).toBe(true);
  });

  it("accepts a valid model with cacheWritePricePerMToken", () => {
    const result = ModelPriceSchema.safeParse({ ...validModel, cacheWritePricePerMToken: 3.125 });
    expect(result.success).toBe(true);
  });

  it("rejects negative input or output prices", () => {
    expect(ModelPriceSchema.safeParse({ ...validModel, inputPricePerMToken: -0.01 }).success).toBe(
      false,
    );
    expect(ModelPriceSchema.safeParse({ ...validModel, outputPricePerMToken: -1 }).success).toBe(
      false,
    );
    expect(
      ModelPriceSchema.safeParse({ ...validModel, cacheReadPricePerMToken: -0.5 }).success,
    ).toBe(false);
  });

  it("rejects a negative cacheWritePricePerMToken when present", () => {
    expect(
      ModelPriceSchema.safeParse({ ...validModel, cacheWritePricePerMToken: -2 }).success,
    ).toBe(false);
  });

  it("rejects non-finite prices", () => {
    expect(ModelPriceSchema.safeParse({ ...validModel, inputPricePerMToken: NaN }).success).toBe(
      false,
    );
    expect(
      ModelPriceSchema.safeParse({ ...validModel, outputPricePerMToken: Infinity }).success,
    ).toBe(false);
  });

  it.each(["id", "canonicalName", "provider", "mode"] as const)(
    "rejects a model missing required field %s",
    (field) => {
      const { [field]: _omitted, ...rest } = validModel;
      expect(ModelPriceSchema.safeParse(rest).success).toBe(false);
    },
  );

  it("rejects a model missing numeric pricing fields", () => {
    const { inputPricePerMToken: _omitted, ...rest } = validModel;
    expect(ModelPriceSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects wrong types for capability fields", () => {
    expect(
      ModelPriceSchema.safeParse({ ...validModel, supportsFunctionCalling: "yes" }).success,
    ).toBe(false);
    expect(ModelPriceSchema.safeParse({ ...validModel, modalities: "text" }).success).toBe(false);
  });

  it("infers a type equal to ModelPrice", () => {
    expectTypeOf<z.infer<typeof ModelPriceSchema>>().toEqualTypeOf<ModelPrice>();
  });
});

describe("CatalogSchema", () => {
  const validCatalog = {
    schemaVersion: 1,
    generatedAt: "2026-12-16T00:00:00.000Z",
    models: [validModel],
  };

  it("accepts a valid catalog", () => {
    expect(CatalogSchema.safeParse(validCatalog).success).toBe(true);
  });

  it("accepts an empty model list", () => {
    expect(CatalogSchema.safeParse({ ...validCatalog, models: [] }).success).toBe(true);
  });

  it("rejects a catalog containing an invalid model", () => {
    const result = CatalogSchema.safeParse({
      ...validCatalog,
      models: [{ ...validModel, inputPricePerMToken: -1 }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects a catalog missing schemaVersion or generatedAt", () => {
    const { schemaVersion: _v, ...noVersion } = validCatalog;
    const { generatedAt: _g, ...noTimestamp } = validCatalog;
    expect(CatalogSchema.safeParse(noVersion).success).toBe(false);
    expect(CatalogSchema.safeParse(noTimestamp).success).toBe(false);
  });

  it("rejects a non-ISO generatedAt", () => {
    expect(CatalogSchema.safeParse({ ...validCatalog, generatedAt: "yesterday" }).success).toBe(
      false,
    );
  });

  it("infers a type equal to Catalog", () => {
    expectTypeOf<z.infer<typeof CatalogSchema>>().toEqualTypeOf<Catalog>();
  });
});

describe("WorkloadInputSchema", () => {
  it("accepts a valid workload", () => {
    expect(WorkloadInputSchema.safeParse(validWorkload).success).toBe(true);
  });

  it("accepts the cache hit rate boundaries 0 and 0.95", () => {
    expect(WorkloadInputSchema.safeParse({ ...validWorkload, cacheHitRate: 0 }).success).toBe(
      true,
    );
    expect(WorkloadInputSchema.safeParse({ ...validWorkload, cacheHitRate: 0.95 }).success).toBe(
      true,
    );
  });

  it("rejects cacheHitRate above 0.95", () => {
    expect(WorkloadInputSchema.safeParse({ ...validWorkload, cacheHitRate: 0.96 }).success).toBe(
      false,
    );
    expect(WorkloadInputSchema.safeParse({ ...validWorkload, cacheHitRate: 1 }).success).toBe(
      false,
    );
  });

  it("rejects cacheHitRate below 0", () => {
    expect(WorkloadInputSchema.safeParse({ ...validWorkload, cacheHitRate: -0.1 }).success).toBe(
      false,
    );
  });

  it("rejects negative volumes", () => {
    expect(
      WorkloadInputSchema.safeParse({ ...validWorkload, requestsPerMonth: -1 }).success,
    ).toBe(false);
    expect(WorkloadInputSchema.safeParse({ ...validWorkload, inputTokens: -5 }).success).toBe(
      false,
    );
    expect(WorkloadInputSchema.safeParse({ ...validWorkload, outputTokens: -5 }).success).toBe(
      false,
    );
  });

  it("rejects a workload missing required fields", () => {
    const { cacheHitRate: _omitted, ...rest } = validWorkload;
    expect(WorkloadInputSchema.safeParse(rest).success).toBe(false);
  });

  it("accepts optional post-MVP fields when valid", () => {
    const result = WorkloadInputSchema.safeParse({
      ...validWorkload,
      batchOffloadRate: 0.3,
      reasoningMultiplier: 2,
    });
    expect(result.success).toBe(true);
  });

  it("infers a type equal to WorkloadInput", () => {
    expectTypeOf<z.infer<typeof WorkloadInputSchema>>().toEqualTypeOf<WorkloadInput>();
  });
});
