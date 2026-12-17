import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "./types.js";
import { perMToTokens } from "./units.js";

const MAX_CACHE_HIT_RATE = 0.95;

function assertValidWorkload(workload: WorkloadInput): void {
  if (!(workload.requestsPerMonth > 0)) {
    throw new RangeError("requestsPerMonth must be greater than 0");
  }
  if (!(workload.cacheHitRate >= 0 && workload.cacheHitRate <= MAX_CACHE_HIT_RATE)) {
    throw new RangeError(`cacheHitRate must be between 0 and ${MAX_CACHE_HIT_RATE}`);
  }
  if (!(workload.inputTokens >= 0) || !(workload.outputTokens >= 0)) {
    throw new RangeError("inputTokens and outputTokens must be non-negative");
  }
}

/**
 * Computes the monthly bill for a workload at one provider's prices.
 * Cache write cost is 0 for the MVP: the workload model has no cache-write token count.
 */
export function computeMonthlyBill(price: ModelPrice, workload: WorkloadInput): WorkloadBillResult {
  assertValidWorkload(workload);

  const monthlyRequests = workload.requestsPerMonth;
  const uncachedInputTokensPerReq = workload.inputTokens * (1 - workload.cacheHitRate);
  const cachedInputTokensPerReq = workload.inputTokens * workload.cacheHitRate;
  const outputTokensPerReq = workload.outputTokens;

  const uncachedInputCost = perMToTokens(
    price.inputPricePerMToken,
    monthlyRequests * uncachedInputTokensPerReq,
  );
  const cachedInputCost = perMToTokens(
    price.cacheReadPricePerMToken,
    monthlyRequests * cachedInputTokensPerReq,
  );
  const cacheWriteCost = 0;
  const outputCost = perMToTokens(price.outputPricePerMToken, monthlyRequests * outputTokensPerReq);
  const totalCost = uncachedInputCost + cachedInputCost + cacheWriteCost + outputCost;

  return {
    modelId: price.id,
    provider: price.provider,
    breakdown: {
      uncachedInputCost,
      cachedInputCost,
      cacheWriteCost,
      outputCost,
      totalCost,
    },
    totalMonthlyCost: totalCost,
  };
}

/** Checks that a prompt cache hit ratio is within the supported 0 to 0.95 range. */
export function validateCacheHitRate(ratio: number): { valid: boolean; error?: string } {
  if (Number.isFinite(ratio) && ratio >= 0 && ratio <= MAX_CACHE_HIT_RATE) {
    return { valid: true };
  }
  return { valid: false, error: `Cache hit ratio must be between 0 and ${MAX_CACHE_HIT_RATE}` };
}
