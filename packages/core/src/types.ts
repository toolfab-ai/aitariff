export const CATALOG_SCHEMA_VERSION = 1 as const;

export interface ModelPrice {
  id: string;
  canonicalName: string;
  provider: string;
  inputPricePerMToken: number;
  outputPricePerMToken: number;
  cacheReadPricePerMToken: number;
  cacheWritePricePerMToken?: number | undefined;
  contextLength: number;
  modalities: string[];
  supportsFunctionCalling: boolean;
  mode: string;
}

export interface Catalog {
  schemaVersion: number;
  generatedAt: string;
  /** Git commit (or ref such as "main") of the upstream catalog data source. */
  commitHash?: string | undefined;
  models: ModelPrice[];
}

export interface WorkloadInput {
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  /** Prompt cache hit rate, from 0 to 0.95 inclusive. */
  cacheHitRate: number;
  /** Post-MVP: share of requests routed to batch pricing. */
  batchOffloadRate?: number | undefined;
  /** Post-MVP: multiplier applied to output tokens for reasoning models. */
  reasoningMultiplier?: number | undefined;
}

export interface WorkloadCostBreakdown {
  uncachedInputCost: number;
  cachedInputCost: number;
  cacheWriteCost: number;
  outputCost: number;
  totalCost: number;
}

export interface WorkloadBillResult {
  modelId: string;
  provider: string;
  breakdown: WorkloadCostBreakdown;
  totalMonthlyCost: number;
}
