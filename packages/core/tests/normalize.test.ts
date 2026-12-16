import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LiteLLMAdapter } from "../src/adapters/litellm.js";
import { CanonicalRegistry } from "../src/canonical/registry.js";
import { normalizeCatalog } from "../src/normalize.js";
import { CatalogSchema } from "../src/schemas.js";

const sampleJson: Record<string, unknown> = JSON.parse(
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "fixtures", "litellm-sample.json"),
    "utf8",
  ),
);

describe("normalizeCatalog", () => {
  const adapter = new LiteLLMAdapter();
  const registry = new CanonicalRegistry([
    {
      canonical: "llama-3.3-70b-instruct",
      matches: { substrings: ["llama-3.3-70b"] },
    },
    {
      canonical: "gpt-4o",
      matches: { regex: "^gpt-4o$" },
    },
  ]);

  it("produces a valid Catalog schema", () => {
    const catalog = normalizeCatalog(sampleJson, adapter, registry);
    const parsed = CatalogSchema.safeParse(catalog);
    expect(parsed.success).toBe(true);
    expect(catalog.schemaVersion).toBe(1);
    expect(catalog.models.length).toBeGreaterThan(0);
  });

  it("assigns canonical names to matching models", () => {
    const catalog = normalizeCatalog(sampleJson, adapter, registry);
    const llama = catalog.models.find((m) => m.id.includes("Llama-3.3-70B-Instruct"));
    expect(llama?.canonicalName).toBe("llama-3.3-70b-instruct");
  });
});
