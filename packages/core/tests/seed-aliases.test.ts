import { describe, expect, it } from "vitest";
import { SEED_CANONICAL_REGISTRY } from "../src/canonical/seed.js";

describe("SEED_CANONICAL_REGISTRY", () => {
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
});
