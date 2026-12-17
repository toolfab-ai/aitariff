import { CORE_PACKAGE_NAME } from "@aitariff/core";
import { describe, expect, it } from "vitest";

describe("web smoke", () => {
  it("imports the core package", () => {
    expect(CORE_PACKAGE_NAME).toBe("@aitariff/core");
  });
});
