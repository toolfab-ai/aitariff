import { describe, expect, it } from "vitest";
import { LiteLLMAdapter } from "../src/adapters/litellm.js";

describe("LiteLLMAdapter skeleton", () => {
  const adapter = new LiteLLMAdapter();

  it("omits sample_spec from models and skipped", () => {
    const result = adapter.parse({
      sample_spec: { mode: "chat" },
      "gpt-4o": { mode: "chat", input_cost_per_token: 0.0000025, output_cost_per_token: 0.00001 },
    });
    expect(result.models.map((m) => m.id)).toEqual(["gpt-4o"]);
    expect(result.skipped.find((s) => s.id === "sample_spec")).toBeUndefined();
  });

  it("returns an empty result for a non-object payload", () => {
    for (const raw of [null, undefined, 42, "text", [1, 2], true]) {
      const result = adapter.parse(raw);
      expect(result.models).toEqual([]);
      expect(result.skipped).toHaveLength(1);
      expect(result.skipped[0]?.reason).toBe("Raw payload is not an object");
    }
  });

  it("skips non-object entries with a reason instead of throwing", () => {
    const result = adapter.parse({ "bad-entry": "oops", "null-entry": null, "arr-entry": [] });
    expect(result.models).toEqual([]);
    expect(result.skipped).toEqual([
      { id: "bad-entry", reason: "Entry is not an object" },
      { id: "null-entry", reason: "Entry is not an object" },
      { id: "arr-entry", reason: "Entry is not an object" },
    ]);
  });

  it("tracks skipped entries with a reason for invalid mode", () => {
    const result = adapter.parse({ "no-mode": { input_cost_per_token: 0.000001 } });
    expect(result.models).toEqual([]);
    expect(result.skipped).toEqual([{ id: "no-mode", reason: "Missing or invalid mode" }]);
  });
});
