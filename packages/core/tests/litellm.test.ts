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

describe("LiteLLMAdapter", () => {
  const adapter = new LiteLLMAdapter();

  it("handles non-object root payloads gracefully", () => {
    const resultNull = adapter.parse(null);
    expect(resultNull.models).toEqual([]);
    expect(resultNull.skipped).toHaveLength(1);
    expect(resultNull.skipped[0]?.reason).toContain("not an object");

    const resultString = adapter.parse("not-json");
    expect(resultString.models).toEqual([]);
    expect(resultString.skipped[0]?.reason).toContain("not an object");
  });

  it("omits sample_spec from output models and skipped", () => {
    const result = adapter.parse(sampleJson);
    expect(result.models.some((m) => m.id === "sample_spec")).toBe(false);
    expect(result.skipped.some((s) => s.id === "sample_spec")).toBe(false);
  });

  it("resolves multi-hop alias_of references", () => {
    const result = adapter.parse(sampleJson);
    const multiHop = result.models.find((m) => m.id === "anthropic/claude-3-5-sonnet-latest");
    expect(multiHop).toBeDefined();
    expect(multiHop?.inputPricePerMToken).toBe(3);
    expect(multiHop?.outputPricePerMToken).toBe(15);
  });

  it("resolves alias models to the canonical name of their target", () => {
    const result = adapter.parse(sampleJson);
    const alias = result.models.find((m) => m.id === "anthropic/claude-3-5-sonnet-latest");
    expect(alias?.canonicalName).toBe("claude-3-5-sonnet");
  });

  it("uses the model's own id as canonicalName for non-alias entries", () => {
    const result = adapter.parse(sampleJson);
    const direct = result.models.find((m) => m.id === "claude-3-5-sonnet");
    expect(direct?.canonicalName).toBe("claude-3-5-sonnet");
  });

  it("skips circular alias references with accurate reason", () => {
    const result = adapter.parse(sampleJson);
    const cycleA = result.skipped.find((s) => s.id === "cycle-a");
    const cycleB = result.skipped.find((s) => s.id === "cycle-b");
    expect(cycleA || cycleB).toBeDefined();
    const cycleSkip = cycleA ?? cycleB;
    expect(cycleSkip?.reason).toMatch(/circular alias_of/i);
  });

  it("skips dangling alias references with accurate reason", () => {
    const result = adapter.parse(sampleJson);
    const dangling = result.skipped.find((s) => s.id === "ghost-alias");
    expect(dangling).toBeDefined();
    expect(dangling?.reason).toMatch(/dangling alias_of/i);
  });

  it("filters non-conversational modes (image, audio, embedding)", () => {
    const result = adapter.parse(sampleJson);
    const ids = result.models.map((m) => m.id);
    expect(ids).not.toContain("dall-e-3");
    expect(ids).not.toContain("whisper-1");
    expect(ids).not.toContain("text-embedding-3-small");

    const dalleSkip = result.skipped.find((s) => s.id === "dall-e-3");
    expect(dalleSkip?.reason).toMatch(/mode/i);
  });

  it("correctly normalizes rates to USD per 1M tokens", () => {
    const result = adapter.parse(sampleJson);
    const gpt4oMini = result.models.find((m) => m.id === "gpt-4o-mini");
    expect(gpt4oMini).toBeDefined();
    expect(gpt4oMini?.inputPricePerMToken).toBeCloseTo(0.15, 6);
    expect(gpt4oMini?.outputPricePerMToken).toBeCloseTo(0.6, 6);
    expect(gpt4oMini?.cacheReadPricePerMToken).toBeCloseTo(0.075, 6);
  });

  it("maps vision modality when supports_vision is true", () => {
    const result = adapter.parse(sampleJson);
    const gpt4oMini = result.models.find((m) => m.id === "gpt-4o-mini");
    expect(gpt4oMini?.modalities).toContain("vision");
    expect(gpt4oMini?.modalities).toContain("text");
  });

  it("skips malformed rows with negative prices or invalid numbers", () => {
    const result = adapter.parse(sampleJson);
    const negative = result.skipped.find((s) => s.id === "malformed-negative-cost");
    expect(negative).toBeDefined();
    expect(negative?.reason).toMatch(/negative/i);

    const stringPrice = result.skipped.find((s) => s.id === "malformed-string-price");
    expect(stringPrice).toBeDefined();
    expect(stringPrice?.reason).toMatch(/invalid/i);
  });
});
