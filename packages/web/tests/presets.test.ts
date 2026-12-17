import { describe, expect, it } from "vitest";
import { WORKLOAD_PRESETS } from "../src/components/calculator/presets.js";

describe("workload presets", () => {
  it("exposes the four architectural presets with spec names", () => {
    expect(WORKLOAD_PRESETS.map((preset) => preset.name)).toEqual([
      "Chatbot",
      "RAG / Agent",
      "Code Generation",
      "Doc Summarization",
    ]);
  });
});
