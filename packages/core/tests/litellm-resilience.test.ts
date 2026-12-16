import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LiteLLMAdapter } from "../src/adapters/litellm.js";

const sampleJson: Record<string, unknown> = JSON.parse(
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "fixtures", "litellm-sample.json"),
    "utf8",
  ),
);

describe("LiteLLMAdapter resilience & scale", () => {
  const adapter = new LiteLLMAdapter();

  it("parses 3,000 synthetic entries in under 50ms", () => {
    const syntheticCatalog: Record<string, unknown> = {};

    for (let i = 0; i < 3000; i++) {
      syntheticCatalog[`provider-${i % 20}/model-${i}`] = {
        max_tokens: 4096,
        max_input_tokens: 32768,
        input_cost_per_token: 0.000001 + (i % 10) * 1e-7,
        output_cost_per_token: 0.000003 + (i % 10) * 1e-7,
        cache_read_input_token_cost: 0.0000005,
        litellm_provider: `provider-${i % 20}`,
        mode: i % 10 === 0 ? "embedding" : "chat",
        supports_function_calling: i % 2 === 0,
        supports_vision: i % 4 === 0,
      };
    }

    const start = performance.now();
    const result = adapter.parse(syntheticCatalog);
    const duration = performance.now() - start;

    expect(duration).toBeLessThan(50);
    expect(result.models.length).toBe(2700);
    expect(result.skipped.length).toBe(300);
    expect(result.models.length + result.skipped.length).toBe(3000);
  });

  it("satisfies invariant: models.length + skipped.length === nonSampleEntries", () => {
    const totalEntries = Object.keys(sampleJson).filter((k) => k !== "sample_spec").length;
    const result = adapter.parse(sampleJson);

    expect(result.models.length + result.skipped.length).toBe(totalEntries);
  });

  it("resiliently skips entries with NaN, null, and non-primitive values", () => {
    const messy = {
      "model-nan": {
        input_cost_per_token: Number.NaN,
        output_cost_per_token: 0.00001,
        mode: "chat",
      },
      "model-null-field": {
        input_cost_per_token: null,
        output_cost_per_token: 0.00001,
        mode: "chat",
      },
      "model-array": ["invalid"],
    };

    const result = adapter.parse(messy);
    expect(result.models).toHaveLength(0);
    expect(result.skipped).toHaveLength(3);
  });
});
