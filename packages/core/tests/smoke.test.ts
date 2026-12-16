import { describe, expect, it } from "vitest";
import { CORE_PACKAGE_NAME } from "../src/index.js";

describe("core smoke", () => {
  it("exposes the package name", () => {
    expect(CORE_PACKAGE_NAME).toBe("@llm-comparator/core");
  });
});
