export const CORE_PACKAGE_NAME = "@aitariff/core" as const;

export { LiteLLMAdapter } from "./adapters/litellm.js";
export type { AdapterResult, CatalogAdapter } from "./adapters/types.js";
export { computeMonthlyBill, validateCacheHitRate } from "./calculator.js";
export {
  CanonicalRegistry,
  type CanonicalRule,
} from "./canonical/registry.js";
export {
  SEED_CANONICAL_REGISTRY,
  SEED_CANONICAL_RULES,
} from "./canonical/seed.js";
export {
  DEFAULT_CATALOG_REF,
  DEFAULT_CATALOG_URL,
  type FetchCatalogOptions,
  fetchCatalog,
} from "./fetch.js";
export { normalizeCatalog } from "./normalize.js";
export {
  type FilterCriteria,
  filterModels,
  type SortDirection,
  type SortKey,
  searchModels,
  sortModels,
} from "./query.js";
export {
  type ArbitrageSpread,
  arbitrageSpread,
  BLENDED_INPUT_WEIGHT,
  BLENDED_OUTPUT_WEIGHT,
  blendedPrice,
  rankByMonthlyBill,
} from "./ranking.js";
export {
  type ActiveFilterValues,
  applyRegistryFilters,
  createDefaultFilterRegistry,
  type DefaultFilterOptions,
  type FilterDefinition,
  type FilterOption,
  FilterRegistry,
  type FilterType,
  isFilterActive,
} from "./registry/filters.js";
export {
  createDefaultSortRegistry,
  type SortDefinition,
  SortRegistry,
} from "./registry/sorts.js";
export {
  CatalogSchema,
  ModelPriceSchema,
  WorkloadInputSchema,
} from "./schemas.js";
export {
  CATALOG_SCHEMA_VERSION,
  type Catalog,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadCostBreakdown,
  type WorkloadInput,
} from "./types.js";
export {
  parseTokenShorthand,
  perMToTokens,
  perTokenToPerM,
  TOKENS_PER_MILLION,
} from "./units.js";
export {
  decodeUrlState,
  encodeUrlState,
  type UrlState,
} from "./urlState.js";
export { FALLBACK_VENDOR_DOCS_URL, getVendorDocsUrl } from "./vendorDocs.js";
