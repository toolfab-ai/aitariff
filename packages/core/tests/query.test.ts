import { describe, expect, it } from "vitest";
import { type FilterCriteria, filterModels, searchModels, sortModels } from "../src/query.js";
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
    id: "groq/llama-3.3-70b",
    canonicalName: "llama-3.3-70b-instruct",
    provider: "groq",
    inputPricePerMToken: 0.59,
    outputPricePerMToken: 0.79,
    contextLength: 128000,
  }),
  model({
    id: "together/Llama-3.3-70B-Instruct-Turbo",
    canonicalName: "llama-3.3-70b-instruct",
    provider: "together",
    inputPricePerMToken: 0.88,
    outputPricePerMToken: 0.88,
    contextLength: 131072,
  }),
  model({
    id: "gpt-4o",
    canonicalName: "gpt-4o",
    provider: "openai",
    inputPricePerMToken: 2.5,
    outputPricePerMToken: 10,
    contextLength: 128000,
    modalities: ["text", "vision"],
  }),
  model({
    id: "deepseek-chat",
    canonicalName: "deepseek-v3",
    provider: "deepseek",
    inputPricePerMToken: 0.27,
    outputPricePerMToken: 1.1,
    contextLength: 64000,
    modalities: ["text"],
  }),
  model({
    id: "azure/gpt-4o-vision-preview",
    canonicalName: "gpt-4o",
    provider: "azure",
    inputPricePerMToken: 2.75,
    outputPricePerMToken: 11,
    contextLength: 32000,
    modalities: ["text", "vision", "audio"],
  }),
];

function ids(list: ModelPrice[]): string[] {
  return list.map((m) => m.id);
}

describe("searchModels", () => {
  it("matches id case-insensitively", () => {
    expect(ids(searchModels(models, "TOGETHER/"))).toEqual([
      "together/Llama-3.3-70B-Instruct-Turbo",
    ]);
  });

  it("matches canonicalName as well as id", () => {
    expect(ids(searchModels(models, "llama-3.3-70b-instruct"))).toEqual([
      "groq/llama-3.3-70b",
      "together/Llama-3.3-70B-Instruct-Turbo",
    ]);
  });

  it("returns every model for an empty query", () => {
    expect(searchModels(models, "")).toHaveLength(models.length);
  });

  it("returns an empty list when nothing matches", () => {
    expect(searchModels(models, "claude")).toEqual([]);
  });

  it("does not mutate the input", () => {
    const copy = [...models];
    searchModels(models, "gpt");
    expect(models).toEqual(copy);
  });
});

describe("filterModels", () => {
  it("returns all models for empty criteria", () => {
    expect(filterModels(models, {})).toHaveLength(models.length);
  });

  it("ORs values within providers", () => {
    const result = filterModels(models, { providers: ["groq", "deepseek"] });
    expect(ids(result)).toEqual(["groq/llama-3.3-70b", "deepseek-chat"]);
  });

  it("treats an empty providers list as no constraint", () => {
    expect(filterModels(models, { providers: [] })).toHaveLength(models.length);
  });

  it("requires every listed modality (AND)", () => {
    const result = filterModels(models, { modalities: ["text", "vision"] });
    expect(ids(result)).toEqual(["gpt-4o", "azure/gpt-4o-vision-preview"]);

    const strict = filterModels(models, { modalities: ["text", "vision", "audio"] });
    expect(ids(strict)).toEqual(["azure/gpt-4o-vision-preview"]);
  });

  it("applies minContextLength as an inclusive lower bound", () => {
    const result = filterModels(models, { minContextLength: 128000 });
    expect(ids(result)).toEqual([
      "groq/llama-3.3-70b",
      "together/Llama-3.3-70B-Instruct-Turbo",
      "gpt-4o",
    ]);
  });

  it("intersects facets with AND across criteria", () => {
    const criteria: FilterCriteria = {
      providers: ["openai", "azure", "groq"],
      modalities: ["vision"],
      minContextLength: 64000,
    };
    expect(ids(filterModels(models, criteria))).toEqual(["gpt-4o"]);
  });

  it("returns an empty list when facets contradict", () => {
    expect(filterModels(models, { providers: ["deepseek"], modalities: ["vision"] })).toEqual([]);
  });
});

describe("sortModels", () => {
  it("sorts by input price ascending by default", () => {
    expect(ids(sortModels(models, "input"))).toEqual([
      "deepseek-chat",
      "groq/llama-3.3-70b",
      "together/Llama-3.3-70B-Instruct-Turbo",
      "gpt-4o",
      "azure/gpt-4o-vision-preview",
    ]);
  });

  it("sorts by output price descending", () => {
    const result = sortModels(models, "output", "desc");
    expect(result[0]?.id).toBe("azure/gpt-4o-vision-preview");
    expect(result[result.length - 1]?.id).toBe("groq/llama-3.3-70b");
  });

  it("sorts by blended price (3:1 input-to-output)", () => {
    const result = sortModels(models, "blended", "asc");
    expect(ids(result)[0]).toBe("deepseek-chat");
    expect(ids(result)[result.length - 1]).toBe("azure/gpt-4o-vision-preview");
  });

  it("does not mutate the input", () => {
    const copy = [...models];
    sortModels(models, "input", "desc");
    expect(models).toEqual(copy);
  });

  it("breaks rate ties by canonical name ascending", () => {
    const tied: ModelPrice[] = [
      model({ id: "host-zeta", canonicalName: "zeta-model", inputPricePerMToken: 2 }),
      model({ id: "host-alpha", canonicalName: "alpha-model", inputPricePerMToken: 2 }),
      model({ id: "host-mid", canonicalName: "mid-model", inputPricePerMToken: 2 }),
      model({ id: "host-cheap", canonicalName: "zeta-cheap", inputPricePerMToken: 1 }),
    ];
    expect(ids(sortModels(tied, "input", "asc"))).toEqual([
      "host-cheap",
      "host-alpha",
      "host-mid",
      "host-zeta",
    ]);
  });

  it("breaks rate ties by canonical name ascending in descending order", () => {
    const tied: ModelPrice[] = [
      model({ id: "host-zeta", canonicalName: "zeta-model", inputPricePerMToken: 2 }),
      model({ id: "host-alpha", canonicalName: "alpha-model", inputPricePerMToken: 2 }),
      model({ id: "host-mid", canonicalName: "mid-model", inputPricePerMToken: 2 }),
      model({ id: "host-top", canonicalName: "top-model", inputPricePerMToken: 3 }),
    ];
    expect(ids(sortModels(tied, "input", "desc"))).toEqual([
      "host-top",
      "host-alpha",
      "host-mid",
      "host-zeta",
    ]);
  });
});

describe("combined search, filter and sort", () => {
  it("narrows by search, then facets, then sorts", () => {
    const searched = searchModels(models, "gpt-4o");
    const filtered = filterModels(searched, { providers: ["azure", "openai"] });
    const sorted = sortModels(filtered, "input", "asc");
    expect(ids(sorted)).toEqual(["gpt-4o", "azure/gpt-4o-vision-preview"]);
  });
});
