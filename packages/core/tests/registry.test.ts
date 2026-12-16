import { describe, expect, it } from "vitest";
import { CanonicalRegistry, fallbackCanonical } from "../src/canonical/registry.js";

describe("fallbackCanonical", () => {
  it("strips AWS regional and cross-region inference prefixes", () => {
    expect(fallbackCanonical("au.anthropic.claude-opus-4")).toBe("claude-opus-4");
    expect(fallbackCanonical("us.anthropic.claude-opus-4-1-20250805-v1:0")).toBe("claude-opus-4.1");
    expect(fallbackCanonical("eu.anthropic.claude-opus-4-5-20251101-v1:0")).toBe("claude-opus-4.5");
    expect(fallbackCanonical("apac.anthropic.claude-opus-4-5-20251101-v1:0")).toBe(
      "claude-opus-4.5",
    );
    expect(fallbackCanonical("cr.anthropic.claude-opus-4-6-v1")).toBe("claude-opus-4.6");
    expect(fallbackCanonical("global.anthropic.claude-opus-4-5-20251101-v1:0")).toBe(
      "claude-opus-4.5",
    );
    expect(fallbackCanonical("us.amazon.nova-pro-v1:0")).toBe("nova-pro");
  });

  it("strips Vertex AI @ tags", () => {
    expect(fallbackCanonical("claude-opus-4-5@20251101")).toBe("claude-opus-4.5");
    expect(fallbackCanonical("claude-opus-4-6@default")).toBe("claude-opus-4.6");
  });

  it("strips Bedrock version suffixes before date stamps", () => {
    expect(fallbackCanonical("claude-3-opus-20240229-v1")).toBe("claude-3-opus");
    expect(fallbackCanonical("claude-opus-4-5-20251101-v1")).toBe("claude-opus-4.5");
    expect(fallbackCanonical("anthropic.claude-3-5-sonnet-20240620-v1:0")).toBe(
      "claude-3-5-sonnet",
    );
  });

  it("strips the -think reasoning suffix", () => {
    expect(fallbackCanonical("claude-opus-4-8-think")).toBe("claude-opus-4.8");
  });

  it("normalizes Claude number formats and aliases", () => {
    expect(fallbackCanonical("claude-4-opus")).toBe("claude-opus-4");
    expect(fallbackCanonical("claude-opus-4")).toBe("claude-opus-4");
    expect(fallbackCanonical("claude-opus-4.5")).toBe("claude-opus-4.5");
    expect(fallbackCanonical("claude-opus-4-5")).toBe("claude-opus-4.5");
    expect(fallbackCanonical("claude-opus-4-1")).toBe("claude-opus-4.1");
    expect(fallbackCanonical("claude-opus-4.0")).toBe("claude-opus-4");
    expect(fallbackCanonical("claude-3-opus")).toBe("claude-3-opus");
    expect(fallbackCanonical("claude-3.0-opus")).toBe("claude-3-opus");
    expect(fallbackCanonical("claude-3-5-sonnet-20241022")).toBe("claude-3-5-sonnet");
  });
});

describe("fallbackCanonical Gemini and generic suffixes", () => {
  it("normalizes dash-separated version numbers to dots", () => {
    expect(fallbackCanonical("gemini-2-5-pro")).toBe("gemini-2.5-pro");
    expect(fallbackCanonical("gemini-2-0-flash-lite")).toBe("gemini-2.0-flash-lite");
    expect(fallbackCanonical("llama-3-1-8b-instruct")).toBe("llama-3.1-8b-instruct");
    expect(fallbackCanonical("phi-3-5-mini-instruct")).toBe("phi-3.5-mini-instruct");
  });

  it("strips preview and experimental suffixes with optional date qualifiers", () => {
    expect(fallbackCanonical("gemini-2.5-flash-preview")).toBe("gemini-2.5-flash");
    expect(fallbackCanonical("gemini-2.5-flash-preview-05-20")).toBe("gemini-2.5-flash");
    expect(fallbackCanonical("gemini-2.5-flash-lite-preview-06-17")).toBe("gemini-2.5-flash-lite");
    expect(fallbackCanonical("gemini-2.5-pro-exp-03-25")).toBe("gemini-2.5-pro");
    expect(fallbackCanonical("gemini-2.0-flash-experimental")).toBe("gemini-2.0-flash");
  });

  it("strips snapshot revision tags and dashed-date snapshots", () => {
    expect(fallbackCanonical("gemini-2.5-pro-001")).toBe("gemini-2.5-pro");
    expect(fallbackCanonical("google/gemini-1.5-pro-002")).toBe("gemini-1.5-pro");
    expect(fallbackCanonical("gpt-4o-2024-08-06")).toBe("gpt-4o");
  });

  it("keeps non-preview specialized suffixes", () => {
    expect(fallbackCanonical("gemini-2.5-flash-preview-tts")).toBe("gemini-2.5-flash-preview-tts");
    expect(fallbackCanonical("gemini-2.5-flash-image-preview")).toBe("gemini-2.5-flash-image");
  });
});

describe("fallbackCanonical", () => {
  it("keeps the family name when a vendor prefix would leave a bare version", () => {
    expect(fallbackCanonical("kyma/qwen-3-32b")).toBe("qwen-3-32b");
    expect(fallbackCanonical("vercel_ai_gateway/alibaba/qwen-3-30b")).toBe("qwen-3-30b");
    expect(fallbackCanonical("cerebras/qwen-3-32b")).toBe("qwen-3-32b");
    expect(fallbackCanonical("databricks-meta-llama-3-3-70b-instruct")).toBe(
      "llama-3.3-70b-instruct",
    );
    expect(fallbackCanonical("databricks/databricks-meta-llama-3-1-8b-instruct")).toBe(
      "llama-3.1-8b-instruct",
    );
  });

  it("maps meta-llama publisher prefixes to llama", () => {
    expect(fallbackCanonical("meta-llama/Llama-3.2-3B-Instruct")).toBe("llama-3.2-3b-instruct");
    expect(fallbackCanonical("meta-llama-3.1-405b-instruct")).toBe("llama-3.1-405b-instruct");
  });

  it("never returns a slug that starts with a bare version number", () => {
    const ids = [
      "databricks-meta-llama-3-3-70b-instruct",
      "vercel_ai_gateway/alibaba/qwen-3-30b",
      "vercel_ai_gateway/alibaba/qwen-3-32b",
      "kyma/qwen-3-32b",
      "cerebras/qwen-3-32b",
      "together_ai/Qwen/Qwen2-1.5B-Instruct",
      "together_ai/qwen-2-1.5b-instruct",
      "vercel_ai_gateway/alibaba/qwen-3-14b",
      "kyma/qwen-3-coder",
    ];
    for (const id of ids) {
      expect(fallbackCanonical(id)).not.toMatch(/^\d/);
    }
  });

  it("keeps -turbo on GPT models that name distinct versions", () => {
    expect(fallbackCanonical("gpt-4-turbo")).toBe("gpt-4-turbo");
    expect(fallbackCanonical("gpt-3.5-turbo")).toBe("gpt-3.5-turbo");
  });
});

describe("SEED_CANONICAL_REGISTRY", () => {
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

    expect(registry.resolveCanonical("fireworks_ai/gpt-oss-safeguard-120b")).toBe(
      "gpt-oss-safeguard-120b",
    );
    expect(registry.resolveCanonical("groq/gpt-oss-safeguard-20b")).toBe("gpt-oss-safeguard-20b");
  });
});
