import { computeMonthlyBill } from "./calculator.js";
import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "./types.js";

export const BLENDED_INPUT_WEIGHT = 3 as const;
export const BLENDED_OUTPUT_WEIGHT = 1 as const;

export interface ArbitrageSpread {
  minMonthlyCost: number;
  maxMonthlyCost: number;
  spreadPercentage: number;
  hostCount: number;
  cheapestProvider: string | undefined;
}

/** Blended USD per 1M tokens using the 3:1 input-to-output weighting. */
export function blendedPrice(price: ModelPrice): number {
  return (
    (price.inputPricePerMToken * BLENDED_INPUT_WEIGHT +
      price.outputPricePerMToken * BLENDED_OUTPUT_WEIGHT) /
    (BLENDED_INPUT_WEIGHT + BLENDED_OUTPUT_WEIGHT)
  );
}

function compareProviders(a: WorkloadBillResult, b: WorkloadBillResult): number {
  if (a.totalMonthlyCost !== b.totalMonthlyCost) {
    return a.totalMonthlyCost - b.totalMonthlyCost;
  }
  return a.provider.localeCompare(b.provider);
}

/** Computes each host's monthly bill and sorts cheapest first, breaking ties by provider name. */
export function rankByMonthlyBill(
  prices: ModelPrice[],
  workload: WorkloadInput,
): WorkloadBillResult[] {
  return prices.map((price) => computeMonthlyBill(price, workload)).sort(compareProviders);
}

/**
 * Measures the cost gap between the cheapest and most expensive host.
 * Without a workload, hosts are compared by blended per-1M rate instead of monthly bill.
 */
export function arbitrageSpread(prices: ModelPrice[], workload?: WorkloadInput): ArbitrageSpread {
  if (prices.length === 0) {
    return {
      minMonthlyCost: 0,
      maxMonthlyCost: 0,
      spreadPercentage: 0,
      hostCount: 0,
      cheapestProvider: undefined,
    };
  }

  const costs = workload
    ? rankByMonthlyBill(prices, workload).map((bill) => ({
        cost: bill.totalMonthlyCost,
        provider: bill.provider,
      }))
    : prices.map((price) => ({ cost: blendedPrice(price), provider: price.provider }));

  const sorted = [...costs].sort((a, b) => a.cost - b.cost || a.provider.localeCompare(b.provider));
  const cheapest = sorted[0];
  const priciest = sorted[sorted.length - 1];
  if (!cheapest || !priciest) {
    throw new Error("unreachable: non-empty prices produced no costs");
  }

  const spreadPercentage =
    cheapest.cost === 0 ? 0 : ((priciest.cost - cheapest.cost) / cheapest.cost) * 100;

  return {
    minMonthlyCost: cheapest.cost,
    maxMonthlyCost: priciest.cost,
    spreadPercentage,
    hostCount: prices.length,
    cheapestProvider: cheapest.provider,
  };
}
