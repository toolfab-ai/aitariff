import type { ModelPrice } from "../types.js";

export interface AdapterResult {
  models: ModelPrice[];
  skipped: Array<{ id: string; reason: string }>;
}

export interface CatalogAdapter<TRaw = unknown> {
  parse(raw: TRaw): AdapterResult;
}
