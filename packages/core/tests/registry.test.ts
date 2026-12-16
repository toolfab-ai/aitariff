import { describe, expect, it } from "vitest";
import { CanonicalRegistry, fallbackCanonical } from "../src/canonical/registry.js";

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
    expect(
      registry.resolveCanonical(
        "together_ai/meta-llama/Llama-3.3-70B-Instruct-Turbo",
      ),
    ).toBe("llama-3.3-70b-instruct");
    expect(registry.resolveCanonical("groq/llama-3.3-70b-versatile")).toBe(
      "llama-3.3-70b-instruct",
    );
  });

  it("resolves model by regex match", () => {
    expect(registry.resolveCanonical("deepseek/deepseek-chat")).toBe(
      "deepseek-v3",
    );
  });

  it("collapses multi-vendor, platform, and quantization variants into canonical entities", () => {
    const gptOss120bVariants = [
      "databricks/databricks-gpt-oss-120b",
      "azure_ai/fw-gpt-oss-120b",
      "fireworks_ai/gpt-oss-120b",
      "vertex_ai/gpt-oss-120b-maas",
      "lemonade/gpt-oss-120b-mxfp-gguf",
      "deepinfra/gpt-oss-120b-ultra",
      "ollama/gpt-oss:120b-cloud",
      "bedrock/openai.gpt-oss-120b",
      "bedrock/openai.gpt-oss-120b-1",
    ];

    for (const v of gptOss120bVariants) {
      expect(registry.resolveCanonical(v)).toBe("gpt-oss-120b");
    }

    expect(registry.resolveCanonical("databricks/databricks-gpt-oss-20b")).toBe("gpt-oss-20b");
    expect(registry.resolveCanonical("lemonade/gpt-oss-20b-mxfp4-gguf")).toBe("gpt-oss-20b");
    expect(registry.resolveCanonical("ollama/gpt-oss:20b-cloud")).toBe("gpt-oss-20b");

    expect(registry.resolveCanonical("fireworks_ai/gpt-oss-safeguard-120b")).toBe("gpt-oss-safeguard-120b");
    expect(registry.resolveCanonical("groq/gpt-oss-safeguard-20b")).toBe("gpt-oss-safeguard-20b");
  });
});
