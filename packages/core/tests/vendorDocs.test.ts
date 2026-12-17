import { describe, expect, it } from "vitest";
import { FALLBACK_VENDOR_DOCS_URL, getVendorDocsUrl } from "../src/index.js";

describe("getVendorDocsUrl", () => {
  it("maps known providers to their pricing pages", () => {
    expect(getVendorDocsUrl("openai")).toBe("https://openai.com/pricing");
    expect(getVendorDocsUrl("anthropic")).toBe("https://www.anthropic.com/pricing");
    expect(getVendorDocsUrl("deepinfra")).toBe("https://deepinfra.com/models");
    expect(getVendorDocsUrl("groq")).toBe("https://groq.com/pricing");
    expect(getVendorDocsUrl("openrouter")).toBe("https://openrouter.ai/models");
  });

  it("falls back to the catalog source for unknown providers", () => {
    expect(getVendorDocsUrl("unknown-vendor")).toBe(FALLBACK_VENDOR_DOCS_URL);
  });
});
