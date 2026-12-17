export interface UrlState {
  models?: string[] | undefined;
  req?: number | undefined;
  in_tokens?: number | undefined;
  out_tokens?: number | undefined;
  /** Legacy alias of `in_tokens`, accepted on decode and on encode when `in_tokens` is unset. */
  in?: number | undefined;
  /** Legacy alias of `out_tokens`, accepted on decode and on encode when `out_tokens` is unset. */
  out?: number | undefined;
  cache?: number | undefined;
  ctx?: number | undefined;
  sort?: "input" | "output" | "blended" | undefined;
  dir?: "asc" | "desc" | undefined;
  query?: string | undefined;
  providers?: string[] | undefined;
  vision?: boolean | undefined;
  reasoning?: boolean | undefined;
  tool_call?: boolean | undefined;
  view?: "cards" | "table" | undefined;
}

export function encodeUrlState(state: UrlState): URLSearchParams {
  const params = new URLSearchParams();

  if (state.query && state.query.trim().length > 0) {
    params.set("q", state.query.trim());
  }
  if (state.models && state.models.length > 0) {
    params.set("models", state.models.join(","));
  }
  if (state.providers && state.providers.length > 0) {
    params.set("providers", state.providers.join(","));
  }
  if (state.req !== undefined && state.req > 0) {
    params.set("req", String(state.req));
  }
  const inTokens = state.in_tokens ?? state.in;
  if (inTokens !== undefined && inTokens >= 0) {
    params.set("in_tokens", String(inTokens));
  }
  const outTokens = state.out_tokens ?? state.out;
  if (outTokens !== undefined && outTokens >= 0) {
    params.set("out_tokens", String(outTokens));
  }
  if (state.cache !== undefined && state.cache >= 0) {
    params.set("cache", String(state.cache));
  }
  if (state.ctx !== undefined && state.ctx > 0) {
    params.set("ctx", String(state.ctx));
  }
  if (state.sort) {
    params.set("sort", state.sort);
  }
  if (state.dir) {
    params.set("dir", state.dir);
  }
  if (state.vision) {
    params.set("vision", "1");
  }
  if (state.reasoning) {
    params.set("reasoning", "1");
  }
  if (state.tool_call) {
    params.set("tool_call", "1");
  }
  if (state.view === "table") {
    params.set("view", "table");
  }

  return params;
}

function readNumberParam(
  params: URLSearchParams,
  key: string,
  min?: number,
  max?: number,
): number | undefined {
  if (!params.has(key)) return undefined;
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num)) return undefined;
  if (min !== undefined && num < min) return undefined;
  if (max !== undefined && num > max) return undefined;
  return num;
}

function readBooleanParam(params: URLSearchParams, key: string): boolean | undefined {
  const raw = params.get(key);
  if (raw === "1" || raw === "true") return true;
  return undefined;
}

export function decodeUrlState(input: URLSearchParams | string): UrlState {
  const params = typeof input === "string" ? new URLSearchParams(input) : input;
  const state: UrlState = {};

  const q = params.get("q");
  if (q && q.trim().length > 0) {
    state.query = q.trim();
  }

  const models = params.get("models");
  if (models) {
    state.models = models.split(",").filter((s) => s.length > 0);
  }

  const providers = params.get("providers");
  if (providers) {
    state.providers = providers.split(",").filter((s) => s.length > 0);
  }

  state.req = readNumberParam(params, "req", 1);
  state.in_tokens = readNumberParam(params, "in_tokens", 0) ?? readNumberParam(params, "in", 0);
  state.out_tokens = readNumberParam(params, "out_tokens", 0) ?? readNumberParam(params, "out", 0);
  state.cache = readNumberParam(params, "cache", 0, 0.95);
  state.ctx = readNumberParam(params, "ctx", 1);

  const sort = params.get("sort");
  if (sort === "input" || sort === "output" || sort === "blended") {
    state.sort = sort;
  }

  const dir = params.get("dir");
  if (dir === "asc" || dir === "desc") {
    state.dir = dir;
  }

  if (readBooleanParam(params, "vision")) {
    state.vision = true;
  }
  if (readBooleanParam(params, "reasoning")) {
    state.reasoning = true;
  }
  if (readBooleanParam(params, "tool_call")) {
    state.tool_call = true;
  }

  if (params.get("view") === "table") {
    state.view = "table";
  }

  return state;
}
