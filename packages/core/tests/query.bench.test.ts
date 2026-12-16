import { describe, expect, it } from "vitest";
import { filterModels, searchModels, sortModels } from "../src/query.js";
import type { ModelPrice } from "../src/types.js";

const MODEL_COUNT = 3_000;
const LATENCY_BUDGET_MS = 50;

const PROVIDERS = ["openai", "anthropic", "groq", "together", "fireworks", "deepinfra"] as const;
const MODALITIES = [["text"], ["text", "vision"], ["text", "vision", "audio"]] as const;

function syntheticModels(count: number): ModelPrice[] {
  return Array.from({ length: count }, (_, i) => {
    const provider = PROVIDERS[i % PROVIDERS.length] ?? "openai";
    const modalities = MODALITIES[i % MODALITIES.length] ?? ["text"];
    return {
      id: `${provider}/model-${i}`,
      canonicalName: `canonical-family-${i % 250}`,
      provider,
      inputPricePerMToken: ((i * 7) % 50) + 0.1,
      outputPricePerMToken: ((i * 13) % 120) + 0.2,
      cacheReadPricePerMToken: 0.05,
      contextLength: 8_000 * ((i % 8) + 1),
      modalities: [...modalities],
      supportsFunctionCalling: i % 2 === 0,
      mode: "chat",
    };
  });
}

describe("query latency", () => {
  it("runs search + filter + sort over 3,000 models within the 50ms budget", () => {
    const models = syntheticModels(MODEL_COUNT);
    expect(models).toHaveLength(MODEL_COUNT);

    const run = (): ModelPrice[] => {
      const searched = searchModels(models, "model-1");
      const filtered = filterModels(searched, {
        providers: ["groq", "together"],
        modalities: ["text", "vision"],
        minContextLength: 16_000,
      });
      return sortModels(filtered, "blended", "asc");
    };

    run();

    const start = performance.now();
    const result = run();
    const elapsedMs = performance.now() - start;

    expect(result.length).toBeGreaterThan(0);
    expect(elapsedMs).toBeLessThan(LATENCY_BUDGET_MS);
  });
});
