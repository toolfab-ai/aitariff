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

  it("returns an empty state for empty params without defaulting numeric fields to 0", () => {
    const decoded = decodeUrlState(new URLSearchParams());

    expect(decoded).toEqual({});
    expect(decoded.req).toBeUndefined();
    expect(decoded.in).toBeUndefined();
    expect(decoded.out).toBeUndefined();
    expect(decoded.cache).toBeUndefined();
    expect(decoded.ctx).toBeUndefined();
  });

  it("ignores numeric params that are present but empty", () => {
    const decoded = decodeUrlState(new URLSearchParams("in=&out=&cache=&req=&ctx="));

    expect(decoded.in).toBeUndefined();
    expect(decoded.out).toBeUndefined();
    expect(decoded.cache).toBeUndefined();
    expect(decoded.req).toBeUndefined();
    expect(decoded.ctx).toBeUndefined();
  });

  it("decodes numeric params when present, including zero for in/out/cache", () => {
    const decoded = decodeUrlState(new URLSearchParams("in=0&out=0&cache=0&req=10&ctx=2000"));

    expect(decoded.in).toBe(0);
    expect(decoded.out).toBe(0);
    expect(decoded.cache).toBe(0);
    expect(decoded.req).toBe(10);
    expect(decoded.ctx).toBe(2000);
  });
});
