import { describe, expect, it } from "vitest";
import { SEED_CANONICAL_REGISTRY } from "../src/canonical/seed.js";

describe("SEED_CANONICAL_REGISTRY", () => {
  it("never reduces a model to a bare version number", () => {
    const cropped: [string, string][] = [
      ["together_ai/Qwen/Qwen2-1.5B-Instruct", "qwen-2-1.5b-instruct"],
      ["databricks/databricks-meta-llama-3-1-8b-instruct", "llama-3.1-8b-instruct"],
      ["vercel_ai_gateway/alibaba/qwen-3-14b", "qwen-3-14b"],
      ["vercel_ai_gateway/alibaba/qwen-3-235b", "qwen-3-235b"],
      ["databricks/databricks-meta-llama-3-3-70b-instruct", "llama-3.3-70b-instruct"],
      ["vercel_ai_gateway/alibaba/qwen-3-30b", "qwen-3-30b"],
      ["vercel_ai_gateway/alibaba/qwen-3-32b", "qwen-3-32b"],
      ["kyma/qwen-3-32b", "qwen-3-32b"],
      ["cerebras/qwen-3-32b", "qwen-3-32b"],
      ["kyma/qwen-3-coder", "qwen-3-coder"],
    ];
    for (const [id, canonical] of cropped) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(id)).toBe(canonical);
    }
  });

  it("resolves Llama 3.1 and 3.3 variants with their family name intact", () => {
    const llama33 = [
      "databricks/databricks-meta-llama-3-3-70b-instruct",
      "meta-llama/llama-3.3-70b-instruct",
      "meta-llama-3.3-70b",
      "llama-3-3-70b-instruct",
      "llama-v3p3-70b-instruct",
      "together_ai/meta-llama/Llama-3.3-70B-Instruct-Turbo",
    ];
    for (const id of llama33) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(id)).toBe("llama-3.3-70b-instruct");
    }

    const llama31 = [
      "databricks/databricks-meta-llama-3-1-8b-instruct",
      "meta-llama/Meta-Llama-3.1-8B-Instruct",
      "llama-v3p1-8b-instruct",
    ];
    for (const id of llama31) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(id)).toBe("llama-3.1-8b-instruct");
    }
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("llama-v3p1-405b-instruct")).toBe(
      "llama-3.1-405b-instruct",
    );
  });

  it("resolves Llama 3.2 size and vision variants", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("meta-llama/Llama-3.2-3B-Instruct")).toBe(
      "llama-3.2-3b-instruct",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("llama-3.2-1b-instruct")).toBe(
      "llama-3.2-1b-instruct",
    );
    expect(
      SEED_CANONICAL_REGISTRY.resolveCanonical("meta-llama/llama-3.2-11b-vision-instruct"),
    ).toBe("llama-3.2-11b-vision-instruct");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("llama-3.2-90b-vision-instruct")).toBe(
      "llama-3.2-90b-vision-instruct",
    );
  });

  it("resolves Qwen 3 sizes without dropping the family name", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("qwen-3-30b")).toBe("qwen-3-30b");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("qwen-3-32b")).toBe("qwen-3-32b");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("qwen/qwen3-32b")).toBe("qwen-3-32b");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("qwen-3-8b")).toBe("qwen-3-8b");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("qwen-3-235b")).toBe("qwen-3-235b");
  });

  it("resolves Qwen 2 and 2.5 variants", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("qwen2.5-72b-instruct")).toBe(
      "qwen-2.5-72b-instruct",
    );
    expect(
      SEED_CANONICAL_REGISTRY.resolveCanonical("accounts/fireworks/models/qwen2p5-72b-instruct"),
    ).toBe("qwen-2.5-72b-instruct");
    expect(
      SEED_CANONICAL_REGISTRY.resolveCanonical("openrouter/qwen/qwen-2.5-coder-32b-instruct"),
    ).toBe("qwen-2.5-coder-32b-instruct");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("together_ai/qwen-2-1.5b-instruct")).toBe(
      "qwen-2-1.5b-instruct",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("together_ai/Qwen/Qwen2-1.5B-Instruct")).toBe(
      "qwen-2-1.5b-instruct",
    );
  });

  it("resolves GPT, o-series, and Mistral families", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("openai/gpt-4o-2024-08-06")).toBe("gpt-4o");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gpt-4.1-mini")).toBe("gpt-4.1-mini");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gpt-4.5-preview")).toBe("gpt-4.5");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gpt-4-turbo")).toBe("gpt-4-turbo");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gpt-3.5-turbo")).toBe("gpt-3.5-turbo");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("o1-mini")).toBe("o1-mini");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("o3-mini")).toBe("o3-mini");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("mistralai/Mistral-Large-2411")).toBe(
      "mistral-large",
    );
  });

  it("keeps DeepSeek publisher-prefixed ids on the family name", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("deepseek-ai/DeepSeek-V3")).toBe("deepseek-v3");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("deepseek-ai/DeepSeek-R1")).toBe("deepseek-r1");
  });

  it("keeps other vendor families (GLM, Kimi, MiniMax, Yi) as their own names", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("kyma/glm-3.6-plus")).toBe("glm-3.6-plus");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("kyma/kimi-k2")).toBe("kimi-k2");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("kyma/minimax-m1")).toBe("minimax-m1");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("yi-34b-chat")).toBe("yi-34b-chat");
  });
  it("resolves multi-provider Llama 3.3 70B variants to canonical ID", () => {
    expect(
      SEED_CANONICAL_REGISTRY.resolveCanonical(
        "together_ai/meta-llama/Llama-3.3-70B-Instruct-Turbo",
      ),
    ).toBe("llama-3.3-70b-instruct");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("groq/llama-3.3-70b-versatile")).toBe(
      "llama-3.3-70b-instruct",
    );
    expect(
      SEED_CANONICAL_REGISTRY.resolveCanonical(
        "fireworks_ai/accounts/fireworks/models/llama-v3p3-70b-instruct",
      ),
    ).toBe("llama-3.3-70b-instruct");
  });

  it("resolves DeepSeek chat and reasoner variants", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("deepseek/deepseek-chat")).toBe("deepseek-v3");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("deepseek/deepseek-reasoner")).toBe(
      "deepseek-r1",
    );
  });

  it("resolves Claude 3.5 Sonnet and Haiku variants across providers", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("claude-3-5-sonnet-20241022")).toBe(
      "claude-3-5-sonnet",
    );
    expect(
      SEED_CANONICAL_REGISTRY.resolveCanonical("bedrock/anthropic.claude-3-5-sonnet-20240620-v1:0"),
    ).toBe("claude-3-5-sonnet");
  });

  it("resolves GPT-4o and GPT-4o-mini", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gpt-4o")).toBe("gpt-4o");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("openai/gpt-4o")).toBe("gpt-4o");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gpt-4o-mini")).toBe("gpt-4o-mini");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("openai/gpt-4o-mini")).toBe("gpt-4o-mini");
  });

  it("groups DeepSeek V4 flash and pro variants across providers", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("aiand/deepseek-ai/deepseek-v4-flash")).toBe(
      "deepseek-v4-flash",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("azure_ai/deepseek-flash-latest")).toBe(
      "deepseek-v4-flash",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("aihubmix/deepseek-v4-pro")).toBe(
      "deepseek-v4-pro",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("azure_ai/deepseek-pro")).toBe(
      "deepseek-v4-pro",
    );
  });

  it("groups DeepSeek V4.1 flash variants", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("vendor/deepseek-v4.1-flash")).toBe(
      "deepseek-v4.1-flash",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("vendor/deepseek-v4-1-flash")).toBe(
      "deepseek-v4.1-flash",
    );
  });

  it("groups Claude 3.7 Sonnet variants across dot, dash, date, and Bedrock forms", () => {
    const variants = [
      "claude-3-7-sonnet",
      "claude-3.7-sonnet",
      "claude-3-7-sonnet-20240620-v1",
      "claude-3-7-sonnet-20250219-v1",
      "anthropic.claude-3-7-sonnet-20240620-v1:0",
      "anthropic.claude-3-7-sonnet-20250219-v1:0",
      "us.anthropic.claude-3-7-sonnet-20250219-v1:0",
      "claude-3-7-sonnet@20250219",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-3-7-sonnet");
    }
  });

  it("groups Claude 3.5 Sonnet and Haiku dated, Bedrock, and Vertex variants", () => {
    const sonnet = [
      "claude-3-5-sonnet",
      "claude-3.5-sonnet",
      "claude-3-5-sonnet-20240620-v1",
      "claude-3-5-sonnet-20241022-v2",
      "anthropic.claude-3-5-sonnet-20241022-v2:0",
      "claude-3-5-sonnet-v2@20241022",
    ];
    for (const v of sonnet) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-3-5-sonnet");
    }

    const haiku = [
      "claude-3-5-haiku",
      "claude-3.5-haiku",
      "claude-3-5-haiku-20241022-v1",
      "anthropic.claude-3-5-haiku-20241022-v1:0",
      "us.anthropic.claude-3-5-haiku-20241022-v1:0",
      "claude-3-5-haiku@20241022",
    ];
    for (const v of haiku) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-3-5-haiku");
    }
  });

  it("groups Claude 3 Haiku variants", () => {
    const variants = [
      "claude-3-haiku",
      "claude-3.0-haiku",
      "claude-3-haiku-20240307-v1",
      "anthropic.claude-3-haiku-20240307-v1:0",
      "eu.anthropic.claude-3-haiku-20240307-v1:0",
      "claude-3-haiku@20240307",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-3-haiku");
    }
  });

  it("groups Claude 3 Opus variants across providers", () => {
    const variants = [
      "claude-3-opus",
      "claude-3.0-opus",
      "claude-3-opus-20240229-v1",
      "anthropic.claude-3-opus-20240229-v1:0",
      "us.anthropic.claude-3-opus-20240229-v1:0",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-3-opus");
    }
  });

  it("groups Claude Opus 4 aliases into claude-opus-4", () => {
    const variants = [
      "claude-opus-4",
      "claude-4-opus",
      "claude-opus",
      "au.anthropic.claude-opus-4",
      "claude-opus-4-20250514-v1",
      "anthropic.claude-opus-4-20250514-v1:0",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-opus-4");
    }
  });

  it("groups Claude Opus 4.1 variants", () => {
    const variants = [
      "claude-opus-4.1",
      "claude-opus-4-1",
      "claude-opus-4-1-20250805-v1",
      "au.anthropic.claude-opus-4-1-20250805-v1:0",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-opus-4.1");
    }
  });

  it("groups Claude Opus 4.5 variants across dot, dash, Vertex and Bedrock forms", () => {
    const variants = [
      "claude-opus-4.5",
      "claude-opus-4-5",
      "claude-opus-4-5@20251101",
      "claude-opus-4-5-20251101-v1",
      "anthropic.claude-opus-4-5-20251101-v1:0",
      "global.anthropic.claude-opus-4-5-20251101-v1:0",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-opus-4.5");
    }
  });

  it("groups Claude Opus 4.6 variants", () => {
    const variants = [
      "claude-opus-4.6",
      "claude-opus-4-6",
      "claude-opus-4-6-v1",
      "claude-opus-4-6@default",
      "au.anthropic.claude-opus-4-6-v1",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-opus-4.6");
    }
  });

  it("groups Claude Opus 4.7 and 4.8 variants, including the -think suffix", () => {
    const variants47 = ["claude-opus-4.7", "claude-opus-4-7", "claude-opus-4-7@default"];
    for (const v of variants47) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-opus-4.7");
    }

    const variants48 = [
      "claude-opus-4.8",
      "claude-opus-4-8",
      "claude-opus-4-8@default",
      "claude-opus-4-8-think",
    ];
    for (const v of variants48) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("claude-opus-4.8");
    }
  });

  it("groups Claude Opus 5 variants", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("au.anthropic.claude-opus-5")).toBe(
      "claude-opus-5",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("claude-opus-5")).toBe("claude-opus-5");
  });

  it("groups Gemini 2.5 Pro dot, dash, preview, experimental, and revision variants", () => {
    const variants = [
      "gemini-2.5-pro",
      "gemini-2-5-pro",
      "gemini-2.5-pro-001",
      "gemini-2.5-pro-002",
      "gemini-2.5-pro-preview-03-25",
      "gemini-2.5-pro-preview-06-05",
      "gemini-2.5-pro-exp-03-25",
      "gemini-2.5-pro-experimental",
      "google/gemini-2.5-pro",
      "vertex_ai/gemini-2.5-pro",
    ];
    for (const v of variants) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("gemini-2.5-pro");
    }
  });

  it("groups Gemini 2.5 Flash variants and keeps Flash-Lite separate", () => {
    const flash = [
      "gemini-2.5-flash",
      "gemini-2-5-flash",
      "gemini-2.5-flash-001",
      "gemini-2.5-flash-preview",
      "gemini-2.5-flash-preview-05-20",
      "gemini-2.5-flash-preview-04-17",
      "gemini-2.5-flash-exp",
      "google/gemini-2.5-flash-preview-09-2025",
    ];
    for (const v of flash) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("gemini-2.5-flash");
    }

    const flashLite = [
      "gemini-2.5-flash-lite",
      "gemini-2-5-flash-lite",
      "gemini-2.5-flash-lite-001",
      "gemini-2.5-flash-lite-preview",
      "gemini-2.5-flash-lite-preview-06-17",
      "gemini-2.5-flash-lite-preview-09-2025",
      "vertex_ai/gemini-2.5-flash-lite-preview-09-2025",
    ];
    for (const v of flashLite) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("gemini-2.5-flash-lite");
    }
  });

  it("groups Gemini 2.0 Flash and Flash-Lite variants", () => {
    const flash = [
      "gemini-2.0-flash",
      "gemini-2-0-flash",
      "gemini-2.0-flash-001",
      "gemini-2.0-flash-exp",
    ];
    for (const v of flash) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("gemini-2.0-flash");
    }

    const flashLite = [
      "gemini-2.0-flash-lite",
      "gemini-2-0-flash-lite",
      "gemini-2.0-flash-lite-001",
    ];
    for (const v of flashLite) {
      expect(SEED_CANONICAL_REGISTRY.resolveCanonical(v)).toBe("gemini-2.0-flash-lite");
    }
  });

  it("groups Gemini 1.5 Pro and Flash variants", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("google/gemini-1.5-pro-002")).toBe(
      "gemini-1.5-pro",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-1-5-pro")).toBe("gemini-1.5-pro");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-1.5-flash-002")).toBe(
      "gemini-1.5-flash",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-1-5-flash")).toBe("gemini-1.5-flash");
  });

  it("keeps distinct Gemini specialized variants on separate canonical names", () => {
    expect(
      SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-2.5-computer-use-preview-10-2025"),
    ).toBe("gemini-2.5-computer-use");
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-2.5-flash-preview-tts")).toBe(
      "gemini-2.5-flash-preview-tts",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-2.5-flash-image-preview")).toBe(
      "gemini-2.5-flash-image",
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-2.5-flash")).not.toBe(
      SEED_CANONICAL_REGISTRY.resolveCanonical("gemini-2.5-flash-image-preview"),
    );
  });

  it("keeps distinct Opus generations on separate canonical names", () => {
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("claude-opus-4")).not.toBe(
      SEED_CANONICAL_REGISTRY.resolveCanonical("claude-opus-4.1"),
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("claude-opus-4.5")).not.toBe(
      SEED_CANONICAL_REGISTRY.resolveCanonical("claude-opus-4.6"),
    );
    expect(SEED_CANONICAL_REGISTRY.resolveCanonical("claude-3-opus")).not.toBe(
      SEED_CANONICAL_REGISTRY.resolveCanonical("claude-opus-4"),
    );
  });
});
