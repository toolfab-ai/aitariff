import type { CatalogAdapter } from "./adapters/types.js";
import type { CanonicalRegistry } from "./canonical/registry.js";
import { CATALOG_SCHEMA_VERSION, type Catalog } from "./types.js";

export function normalizeCatalog(
  raw: unknown,
  adapter: CatalogAdapter,
  registry: CanonicalRegistry,
): Catalog {
  const result = adapter.parse(raw);

  const models = result.models.map((model) => ({
    ...model,
    canonicalName: registry.resolveCanonical(model.canonicalName || model.id),
  }));

  return {
    schemaVersion: CATALOG_SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    models,
  };
}
