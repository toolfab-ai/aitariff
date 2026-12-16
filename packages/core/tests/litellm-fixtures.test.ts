import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type RawEntry = Record<string, unknown>;

const FIXTURE_PATH = join(
  dirname(fileURLToPath(import.meta.url)),
  "fixtures",
  "litellm-sample.json",
);
const fixture = JSON.parse(readFileSync(FIXTURE_PATH, "utf8")) as Record<string, RawEntry>;
const keys = Object.keys(fixture);
const modelKeys = keys.filter((key) => key !== "sample_spec");
const entries = modelKeys.map((key) => [key, fixture[key] as RawEntry] as const);

describe("LiteLLM raw fixture", () => {
  it("contains a sample_spec entry alongside model entries", () => {
    expect(fixture.sample_spec).toBeDefined();
    expect(keys).toHaveLength(19);
    expect(modelKeys).toHaveLength(18);
  });

  it("models every entry as a JSON object", () => {
    for (const [, entry] of Object.entries(fixture)) {
      expect(typeof entry).toBe("object");
      expect(entry).not.toBeNull();
      expect(Array.isArray(entry)).toBe(false);
    }
  });

  it("includes direct and multi-hop alias_of pointers", () => {
    const aliases = entries.filter(([, entry]) => typeof entry.alias_of === "string");
    expect(aliases).toHaveLength(5);
    expect(fixture["anthropic/claude-3-5-sonnet-20241022"]?.alias_of).toBe("claude-3-5-sonnet");
    expect(fixture["anthropic/claude-3-5-sonnet-latest"]?.alias_of).toBe(
      "anthropic/claude-3-5-sonnet-20241022",
    );
  });

  it("includes a circular alias_of pair and a dangling alias_of target", () => {
    expect(fixture["cycle-a"]?.alias_of).toBe("cycle-b");
    expect(fixture["cycle-b"]?.alias_of).toBe("cycle-a");
    expect(fixture["ghost-alias"]?.alias_of).toBe("does-not-exist");
    expect(modelKeys).not.toContain("does-not-exist");
  });

  it("covers non-token modes and chat models across providers", () => {
    const modeOf = (key: string): unknown => fixture[key]?.mode;
    expect(modeOf("dall-e-3")).toBe("image_generation");
    expect(modeOf("whisper-1")).toBe("audio_transcription");
    expect(modeOf("text-embedding-3-small")).toBe("embedding");

    const chatProviders = new Set(
      entries
        .filter(([, entry]) => entry.mode === "chat")
        .map(([, entry]) => entry.litellm_provider),
    );
    for (const provider of ["openai", "anthropic", "deepseek", "together_ai", "groq", "bedrock"]) {
      expect(chatProviders).toContain(provider);
    }
  });

  it("carries pricing and capability fields on chat entries", () => {
    const gpt4o = fixture["gpt-4o"];
    expect(gpt4o?.input_cost_per_token).toBe(0.0000025);
    expect(gpt4o?.output_cost_per_token).toBe(0.00001);
    expect(gpt4o?.cache_read_input_token_cost).toBe(0.00000125);
    expect(gpt4o?.max_input_tokens).toBe(128000);
    expect(gpt4o?.supports_function_calling).toBe(true);
  });

  it("includes malformed entries: negative cost, non-numeric price, missing mode", () => {
    expect(fixture["malformed-negative-cost"]?.input_cost_per_token).toBeLessThan(0);
    expect(typeof fixture["malformed-string-price"]?.input_cost_per_token).toBe("string");
    expect(fixture["malformed-missing-mode"]?.mode).toBeUndefined();
  });
});
