import { describe, expect, it } from "vitest";
import { decodeUrlState, encodeUrlState, type UrlState } from "../src/urlState.js";

describe("urlState codec", () => {
  it("encodes and decodes state symmetrically", () => {
    const original: UrlState = {
      query: "llama",
      providers: ["together_ai", "groq"],
      req: 25000,
      in_tokens: 3000,
      out_tokens: 500,
      cache: 0.5,
      ctx: 64000,
      sort: "blended",
      dir: "asc",
      vision: true,
      reasoning: true,
      tool_call: true,
      view: "table",
    };

    const encoded = encodeUrlState(original);
    const decoded = decodeUrlState(encoded);

    expect(decoded).toEqual(original);
    expect(encoded.get("in_tokens")).toBe("3000");
    expect(encoded.get("out_tokens")).toBe("500");
    expect(encoded.get("reasoning")).toBe("1");
    expect(encoded.get("tool_call")).toBe("1");
    expect(encoded.has("in")).toBe(false);
    expect(encoded.has("out")).toBe(false);
  });

  it("encodes legacy in/out fields as in_tokens/out_tokens when the new names are unset", () => {
    const encoded = encodeUrlState({ in: 1200, out: 300 });

    expect(encoded.get("in_tokens")).toBe("1200");
    expect(encoded.get("out_tokens")).toBe("300");
    expect(encoded.has("in")).toBe(false);
    expect(encoded.has("out")).toBe(false);
  });

  it("prefers in_tokens/out_tokens over legacy in/out when encoding both", () => {
    const encoded = encodeUrlState({ in: 1, in_tokens: 2, out: 3, out_tokens: 4 });

    expect(encoded.get("in_tokens")).toBe("2");
    expect(encoded.get("out_tokens")).toBe("4");
  });

  it("omits reasoning and tool_call when false or unset", () => {
    const encoded = encodeUrlState({ reasoning: false, tool_call: false });

    expect(encoded.has("reasoning")).toBe(false);
    expect(encoded.has("tool_call")).toBe(false);
    expect(encoded.toString()).toBe("");
  });

  it("decodes reasoning and tool_call from both 1 and true", () => {
    expect(decodeUrlState("reasoning=1&tool_call=1")).toEqual({
      reasoning: true,
      tool_call: true,
    });
    expect(decodeUrlState("reasoning=true&tool_call=true")).toEqual({
      reasoning: true,
      tool_call: true,
    });
  });

  it("ignores reasoning and tool_call values other than 1 or true", () => {
    const decoded = decodeUrlState("reasoning=0&tool_call=yes");

    expect(decoded.reasoning).toBeUndefined();
    expect(decoded.tool_call).toBeUndefined();
  });

  it("encodes view=table and omits the default cards view", () => {
    expect(encodeUrlState({ view: "table" }).get("view")).toBe("table");
    expect(encodeUrlState({ view: "cards" }).has("view")).toBe(false);
    expect(encodeUrlState({}).has("view")).toBe(false);
  });

  it("decodes view=table and ignores unknown view values", () => {
    expect(decodeUrlState("view=table").view).toBe("table");
    expect(decodeUrlState("view=cards").view).toBeUndefined();
    expect(decodeUrlState("view=grid").view).toBeUndefined();
  });

  it("decodes legacy in/out params into in_tokens/out_tokens", () => {
    const decoded = decodeUrlState("in=5000&out=1000");

    expect(decoded.in_tokens).toBe(5000);
    expect(decoded.out_tokens).toBe(1000);
  });

  it("prefers in_tokens/out_tokens over legacy in/out when both are present", () => {
    const decoded = decodeUrlState("in=5000&in_tokens=7000&out=1000&out_tokens=2000");

    expect(decoded.in_tokens).toBe(7000);
    expect(decoded.out_tokens).toBe(2000);
  });

  it("decodes a complex deep link", () => {
    const decoded = decodeUrlState(
      "?q=llama&providers=deepinfra,together&cache=0.5&in_tokens=10000&out_tokens=2000&reasoning=1&tool_call=1",
    );

    expect(decoded).toEqual({
      query: "llama",
      providers: ["deepinfra", "together"],
      cache: 0.5,
      in_tokens: 10000,
      out_tokens: 2000,
      reasoning: true,
      tool_call: true,
    });
  });

  it("safely handles garbage input and out-of-range bounds", () => {
    const garbage = new URLSearchParams("req=-50&cache=999&sort=random&vision=false");
    const decoded = decodeUrlState(garbage);

    expect(decoded.req).toBeUndefined();
    expect(decoded.cache).toBeUndefined();
    expect(decoded.sort).toBeUndefined();
    expect(decoded.vision).toBeUndefined();
  });

  it("falls back to undefined for malformed numeric values", () => {
    const decoded = decodeUrlState(
      "cache=abc&in_tokens=-5&out_tokens=invalid&req=NaN&ctx=Infinity",
    );

    expect(decoded.cache).toBeUndefined();
    expect(decoded.in_tokens).toBeUndefined();
    expect(decoded.out_tokens).toBeUndefined();
    expect(decoded.req).toBeUndefined();
    expect(decoded.ctx).toBeUndefined();
  });

  it("falls back to legacy in/out when the new params are malformed", () => {
    const decoded = decodeUrlState("in_tokens=-5&in=4000&out_tokens=invalid&out=800");

    expect(decoded.in_tokens).toBe(4000);
    expect(decoded.out_tokens).toBe(800);
  });

  it("rejects cache values below 0 or above 0.95", () => {
    expect(decodeUrlState("cache=-0.1").cache).toBeUndefined();
    expect(decodeUrlState("cache=0.96").cache).toBeUndefined();
    expect(decodeUrlState("cache=0.95").cache).toBe(0.95);
  });

  it("returns an empty state for empty params without defaulting numeric fields to 0", () => {
    const decoded = decodeUrlState(new URLSearchParams());

    expect(decoded).toEqual({});
    expect(decoded.req).toBeUndefined();
    expect(decoded.in_tokens).toBeUndefined();
    expect(decoded.out_tokens).toBeUndefined();
    expect(decoded.cache).toBeUndefined();
    expect(decoded.ctx).toBeUndefined();
  });

  it("ignores numeric params that are present but empty", () => {
    const decoded = decodeUrlState("in_tokens=&out_tokens=&cache=&req=&ctx=");

    expect(decoded.in_tokens).toBeUndefined();
    expect(decoded.out_tokens).toBeUndefined();
    expect(decoded.cache).toBeUndefined();
    expect(decoded.req).toBeUndefined();
    expect(decoded.ctx).toBeUndefined();
  });

  it("decodes numeric params when present, including zero for in/out/cache", () => {
    const decoded = decodeUrlState("in_tokens=0&out_tokens=0&cache=0&req=10&ctx=2000");

    expect(decoded.in_tokens).toBe(0);
    expect(decoded.out_tokens).toBe(0);
    expect(decoded.cache).toBe(0);
    expect(decoded.req).toBe(10);
    expect(decoded.ctx).toBe(2000);
  });
});
