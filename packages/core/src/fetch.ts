import { LiteLLMAdapter } from "./adapters/litellm.js";
import type { CatalogAdapter } from "./adapters/types.js";
import type { CanonicalRegistry } from "./canonical/registry.js";
import { SEED_CANONICAL_REGISTRY } from "./canonical/seed.js";
import { normalizeCatalog } from "./normalize.js";
import type { Catalog } from "./types.js";

export const DEFAULT_CATALOG_REF = "main";
export const DEFAULT_CATALOG_URL = `https://raw.githubusercontent.com/BerriAI/litellm/${DEFAULT_CATALOG_REF}/model_prices_and_context_window.json`;

export interface FetchCatalogOptions {
  url?: string;
  /** Commit hash or ref recorded as catalog provenance; defaults to DEFAULT_CATALOG_REF. */
  commitHash?: string;
  fetchImpl?: typeof fetch;
  adapter?: CatalogAdapter;
  registry?: CanonicalRegistry;
}

export async function fetchCatalog(options: FetchCatalogOptions = {}): Promise<Catalog> {
  const url = options.url ?? DEFAULT_CATALOG_URL;
  const fetchImpl = options.fetchImpl ?? fetch;
  const adapter = options.adapter ?? new LiteLLMAdapter();
  const registry = options.registry ?? SEED_CANONICAL_REGISTRY;

  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch model catalog from ${url}: HTTP ${res.status}`);
  }

  const rawJson: unknown = await res.json();
  const catalog = normalizeCatalog(rawJson, adapter, registry);
  return { ...catalog, commitHash: options.commitHash ?? DEFAULT_CATALOG_REF };
}
