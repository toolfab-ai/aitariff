import { describe, expect, it } from "vitest";
import { decodeUrlState, encodeUrlState, type UrlState } from "../src/urlState.js";

describe("urlState codec", () => {
  it("encodes and decodes state symmetrically", () => {
    const original: UrlState = {
      query: "llama",
      providers: ["together_ai", "groq"],
      req: 25000,
      in: 3000,
      out: 500,
      cache: 0.5,
      ctx: 64000,
      sort: "blended",
      dir: "asc",
      vision: true,
    };

    const encoded = encodeUrlState(original);
    const decoded = decodeUrlState(encoded);

    expect(decoded).toEqual(original);
  });

  it("safely handles garbage input and out-of-range bounds", () => {
    const garbage = new URLSearchParams("req=-50&cache=999&sort=random&vision=false");
    const decoded = decodeUrlState(garbage);

    expect(decoded.req).toBeUndefined();
    expect(decoded.cache).toBeUndefined();
    expect(decoded.sort).toBeUndefined();
    expect(decoded.vision).toBeUndefined();
  });
});
