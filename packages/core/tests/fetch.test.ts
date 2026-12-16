import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { LiteLLMAdapter } from "../src/adapters/litellm.js";
import { CanonicalRegistry } from "../src/canonical/registry.js";
import { DEFAULT_CATALOG_URL, fetchCatalog } from "../src/fetch.js";
import { CatalogSchema } from "../src/schemas.js";

const sampleJson: Record<string, unknown> = JSON.parse(
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "fixtures", "litellm-sample.json"),
    "utf8",
  ),
);

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("fetchCatalog", () => {
  it("returns a valid Catalog from the fetched fixture JSON", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse(sampleJson));

    const catalog = await fetchCatalog({ fetchImpl });

    expect(CatalogSchema.safeParse(catalog).success).toBe(true);
    expect(catalog.schemaVersion).toBe(1);
    expect(catalog.models.length).toBeGreaterThan(0);
    expect(fetchImpl).toHaveBeenCalledWith(DEFAULT_CATALOG_URL);
  });

  it("requests the provided url instead of the default", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse(sampleJson));

    await fetchCatalog({ fetchImpl, url: "https://example.test/prices.json" });

    expect(fetchImpl).toHaveBeenCalledWith("https://example.test/prices.json");
  });

  it("uses the injected adapter and registry", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse(sampleJson));
    const registry = new CanonicalRegistry([
      { canonical: "custom-canonical", matches: { substrings: ["gpt-4o"] } },
    ]);

    const catalog = await fetchCatalog({
      fetchImpl,
      adapter: new LiteLLMAdapter(),
      registry,
    });

    const gpt4o = catalog.models.find((m) => m.id === "gpt-4o");
    expect(gpt4o?.canonicalName).toBe("custom-canonical");
  });

  it("throws a descriptive error on HTTP 500", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => new Response("boom", { status: 500 }));

    await expect(fetchCatalog({ fetchImpl })).rejects.toThrow(
      `Failed to fetch model catalog from ${DEFAULT_CATALOG_URL}: HTTP 500`,
    );
  });
});
