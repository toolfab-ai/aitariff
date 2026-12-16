import { describe, expect, it } from "vitest";
import { CanonicalRegistry } from "../src/canonical/registry.js";

describe("CanonicalRegistry", () => {
  const registry = new CanonicalRegistry([
    {
      canonical: "llama-3.3-70b-instruct",
      matches: {
        substrings: ["llama-3.3-70b", "llama-v3p3-70b"],
      },
    },
    {
      canonical: "deepseek-v3",
      matches: {
        regex: "^deepseek/deepseek-chat$",
      },
    },
  ]);

  it("resolves model by substring match (case-insensitive)", () => {
    expect(registry.resolveCanonical("together_ai/meta-llama/Llama-3.3-70B-Instruct-Turbo")).toBe(
      "llama-3.3-70b-instruct",
    );
    expect(registry.resolveCanonical("groq/llama-3.3-70b-versatile")).toBe(
      "llama-3.3-70b-instruct",
    );
  });

  it("resolves model by regex match", () => {
    expect(registry.resolveCanonical("deepseek/deepseek-chat")).toBe("deepseek-v3");
  });

  it("normalizes provider prefixes and strips vendor suffixes on unmatched models", () => {
    expect(registry.resolveCanonical("unknown-vendor/custom-model-v1")).toBe("custom-model-v1");
    expect(registry.resolveCanonical("aiand/deepseek-ai/deepseek-v4-flash-0813")).toBe(
      "deepseek-v4-flash",
    );
  });
});
