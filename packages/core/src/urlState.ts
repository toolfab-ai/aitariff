export interface UrlState {
  models?: string[] | undefined;
  req?: number | undefined;
  in?: number | undefined;
  out?: number | undefined;
  cache?: number | undefined;
  ctx?: number | undefined;
  sort?: "input" | "output" | "blended" | undefined;
  dir?: "asc" | "desc" | undefined;
  query?: string | undefined;
  providers?: string[] | undefined;
  vision?: boolean | undefined;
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
  if (state.in !== undefined && state.in >= 0) {
    params.set("in", String(state.in));
  }
  if (state.out !== undefined && state.out >= 0) {
    params.set("out", String(state.out));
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
  state.in = readNumberParam(params, "in", 0);
  state.out = readNumberParam(params, "out", 0);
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

  if (params.get("vision") === "1" || params.get("vision") === "true") {
    state.vision = true;
  }

  return state;
}
