import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useUrlState } from "../src/state/useUrlState.js";

function setSearch(search: string): void {
  window.history.replaceState(null, "", `${window.location.pathname}${search}`);
}

describe("useUrlState", () => {
  afterEach(() => {
    setSearch("");
  });

  it("decodes a deep link with new parameter names and reasoning/tool_call flags", () => {
    setSearch(
      "?q=llama&providers=deepinfra,together&cache=0.5&in_tokens=10000&out_tokens=2000&reasoning=1&tool_call=1",
    );

    const { result } = renderHook(() => useUrlState());
    const [state] = result.current;

    expect(state).toMatchObject({
      query: "llama",
      providers: ["deepinfra", "together"],
      cache: 0.5,
      in_tokens: 10000,
      out_tokens: 2000,
      reasoning: true,
      tool_call: true,
    });
  });

  it("decodes legacy in/out params from an old deep link", () => {
    setSearch("?in=5000&out=1000");

    const { result } = renderHook(() => useUrlState());
    const [state] = result.current;

    expect(state.in_tokens).toBe(5000);
    expect(state.out_tokens).toBe(1000);
  });

  it("falls back to defaults for malformed deep link values", () => {
    setSearch("?cache=abc&in_tokens=-5&out_tokens=invalid&reasoning=maybe");

    const { result } = renderHook(() => useUrlState());
    const [state] = result.current;

    expect(state.cache).toBeUndefined();
    expect(state.in_tokens).toBeUndefined();
    expect(state.out_tokens).toBeUndefined();
    expect(state.reasoning).toBeUndefined();
  });

  it("writes updates to the URL using the new parameter names", () => {
    setSearch("");

    const { result } = renderHook(() => useUrlState());

    act(() => {
      result.current[1]({ in_tokens: 3000, out_tokens: 500, reasoning: true, tool_call: true });
    });

    const params = new URLSearchParams(window.location.search);
    expect(params.get("in_tokens")).toBe("3000");
    expect(params.get("out_tokens")).toBe("500");
    expect(params.get("reasoning")).toBe("1");
    expect(params.get("tool_call")).toBe("1");
    expect(params.has("in")).toBe(false);
    expect(params.has("out")).toBe(false);
    expect(result.current[0]).toMatchObject({
      in_tokens: 3000,
      out_tokens: 500,
      reasoning: true,
      tool_call: true,
    });
  });

  it("reacts to popstate by re-decoding the URL", () => {
    setSearch("?in_tokens=100");

    const { result } = renderHook(() => useUrlState());
    expect(result.current[0].in_tokens).toBe(100);

    act(() => {
      setSearch("?in_tokens=200&tool_call=1");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(result.current[0].in_tokens).toBe(200);
    expect(result.current[0].tool_call).toBe(true);
  });
});
