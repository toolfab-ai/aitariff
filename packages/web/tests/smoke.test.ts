import { CORE_PACKAGE_NAME } from "@llm-comparator/core";
import { describe, expect, it } from "vitest";

describe("web smoke", () => {
  it("imports the core package", () => {
    expect(CORE_PACKAGE_NAME).toBe("@llm-comparator/core");
  });
});
