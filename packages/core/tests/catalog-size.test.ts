import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LiteLLMAdapter } from "../src/adapters/litellm.js";
import { SEED_CANONICAL_REGISTRY } from "../src/canonical/seed.js";
import { normalizeCatalog } from "../src/normalize.js";

const SIZE_BUDGET_BYTES = 250 * 1024;

const sampleJson: Record<string, unknown> = JSON.parse(
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "fixtures", "litellm-sample.json"),
    "utf8",
  ),
);

describe("normalized catalog size budget", () => {
  it("serializes within 250 KB", () => {
    const catalog = normalizeCatalog(sampleJson, new LiteLLMAdapter(), SEED_CANONICAL_REGISTRY);
    const serialized = JSON.stringify(catalog);
    const actualSize = Buffer.byteLength(serialized, "utf-8");

    expect(
      actualSize,
      `Serialized catalog size ${actualSize} bytes exceeds 250 KB budget (${SIZE_BUDGET_BYTES} bytes)`,
    ).toBeLessThanOrEqual(SIZE_BUDGET_BYTES);
  });
});
