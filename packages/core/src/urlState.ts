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

  const req = Number(params.get("req"));
  if (Number.isFinite(req) && req > 0) {
    state.req = req;
  }

  const inTok = Number(params.get("in"));
  if (Number.isFinite(inTok) && inTok >= 0) {
    state.in = inTok;
  }

  const outTok = Number(params.get("out"));
  if (Number.isFinite(outTok) && outTok >= 0) {
    state.out = outTok;
  }

  const cache = Number(params.get("cache"));
  if (Number.isFinite(cache) && cache >= 0 && cache <= 0.95) {
    state.cache = cache;
  }

  const ctx = Number(params.get("ctx"));
  if (Number.isFinite(ctx) && ctx > 0) {
    state.ctx = ctx;
  }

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
