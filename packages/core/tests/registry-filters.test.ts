import { describe, expect, it } from "vitest";
import {
  applyRegistryFilters,
  createDefaultFilterRegistry,
  type FilterDefinition,
  FilterRegistry,
} from "../src/registry/filters.js";
import type { ModelPrice } from "../src/types.js";

function model(overrides: Partial<ModelPrice> & Pick<ModelPrice, "id">): ModelPrice {
  return {
    canonicalName: overrides.id,
    provider: "openai",
    inputPricePerMToken: 1,
    outputPricePerMToken: 1,
    cacheReadPricePerMToken: 1,
    contextLength: 8000,
    modalities: ["text"],
    supportsFunctionCalling: false,
    mode: "chat",
    ...overrides,
  };
}

const models: ModelPrice[] = [
  model({
    id: "together/llama",
    provider: "together",
    contextLength: 131072,
    modalities: ["text", "vision"],
  }),
  model({
    id: "together/qwen",
    provider: "together",
    contextLength: 32000,
    modalities: ["text"],
  }),
  model({
    id: "deepinfra/llama",
    provider: "deepinfra",
    contextLength: 128000,
    modalities: ["text", "vision"],
  }),
  model({
    id: "groq/llama",
    provider: "groq",
    contextLength: 128000,
    modalities: ["text"],
  }),
];

function ids(list: ModelPrice[]): string[] {
  return list.map((m) => m.id);
}

describe("FilterRegistry", () => {
  it("exposes type, category, urlParam and predicate for default filters", () => {
    const registry = createDefaultFilterRegistry({ providers: ["together"] });
    const provider = registry.get("provider");
    expect(provider).toMatchObject({
      type: "multi",
      category: "provider",
      urlParam: "providers",
    });
    expect(provider?.options).toEqual([{ label: "together", value: "together" }]);
    expect(registry.get("vision")).toMatchObject({
      type: "boolean",
      category: "modality",
      urlParam: "vision",
    });
    expect(registry.get("context")).toMatchObject({
      type: "range",
      category: "capability",
      urlParam: "ctx",
    });
  });

  it("rejects duplicate ids", () => {
    const registry = new FilterRegistry();
    const definition: FilterDefinition<boolean> = {
      id: "free",
      label: "Free",
      category: "price",
      urlParam: "free",
      type: "boolean",
      predicate: (m) => m.inputPricePerMToken === 0,
    };
    registry.register(definition);
    expect(() => registry.register(definition)).toThrow(/already registered/);
  });
});

describe("applyRegistryFilters", () => {
  it("returns all models when no filter is active", () => {
    const registry = createDefaultFilterRegistry();
    expect(applyRegistryFilters(models, {}, registry)).toHaveLength(models.length);
    expect(
      applyRegistryFilters(models, { provider: [], vision: false, context: 0 }, registry),
    ).toHaveLength(models.length);
  });

  it("combines different categories with AND", () => {
    const registry = createDefaultFilterRegistry();
    const result = applyRegistryFilters(models, { provider: ["together"], vision: true }, registry);
    expect(ids(result)).toEqual(["together/llama"]);
  });

  it("combines values within a multi-value filter with OR", () => {
    const registry = createDefaultFilterRegistry();
    const result = applyRegistryFilters(models, { provider: ["deepinfra", "together"] }, registry);
    expect(ids(result)).toEqual(["together/llama", "together/qwen", "deepinfra/llama"]);
  });

  it("applies the range filter as a minimum context", () => {
    const registry = createDefaultFilterRegistry();
    const result = applyRegistryFilters(models, { context: 128000 }, registry);
    expect(ids(result)).toEqual(["together/llama", "deepinfra/llama", "groq/llama"]);
  });

  it("applies a newly registered filter in the query pipeline", () => {
    const registry = createDefaultFilterRegistry();
    registry.register<boolean>({
      id: "maxInputPrice",
      label: "Cheap input",
      category: "price",
      urlParam: "cheap",
      type: "boolean",
      predicate: (m) => m.inputPricePerMToken <= 0.5,
    });
    const priced = [
      model({ id: "cheap-together", provider: "together", inputPricePerMToken: 0.2 }),
      model({ id: "pricey-together", provider: "together", inputPricePerMToken: 2 }),
      model({ id: "cheap-groq", provider: "groq", inputPricePerMToken: 0.3 }),
    ];
    const result = applyRegistryFilters(
      priced,
      { provider: ["together"], maxInputPrice: true },
      registry,
    );
    expect(ids(result)).toEqual(["cheap-together"]);
  });

  it("ignores values for filters that are not registered", () => {
    const registry = createDefaultFilterRegistry();
    expect(ids(applyRegistryFilters(models, { unknown: ["x"] }, registry))).toEqual(ids(models));
  });
});
