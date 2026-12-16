import { computeMonthlyBill, type ModelPrice, type WorkloadInput } from "@llm-comparator/core";
import { useMemo } from "react";

export interface ProviderBreakdownTableProps {
  hosts: ModelPrice[];
  workload: WorkloadInput;
}

export interface ProviderBreakdownRow {
  price: ModelPrice;
  monthlyBill: number;
  inputCost: number;
  outputCost: number;
  cacheReadCost: number;
}

const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const RATE_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

export function formatUsd(value: number): string {
  return USD_FORMATTER.format(value);
}

export function formatRate(value: number): string {
  return RATE_FORMATTER.format(value);
}

export function formatContext(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1000) return `${Math.round(tokens / 1000)}k`;
  return String(tokens);
}

/** Builds one row per host with its monthly bill, sorted cheapest first. */
export function buildBreakdownRows(
  hosts: ModelPrice[],
  workload: WorkloadInput,
): ProviderBreakdownRow[] {
  return hosts
    .map((price) => {
      const { breakdown, totalMonthlyCost } = computeMonthlyBill(price, workload);
      return {
        price,
        monthlyBill: totalMonthlyCost,
        inputCost: breakdown.uncachedInputCost,
        outputCost: breakdown.outputCost,
        cacheReadCost: breakdown.cachedInputCost,
      };
    })
    .sort(
      (a, b) => a.monthlyBill - b.monthlyBill || a.price.provider.localeCompare(b.price.provider),
    );
}

export function ProviderBreakdownTable({ hosts, workload }: ProviderBreakdownTableProps) {
  const rows = useMemo(() => buildBreakdownRows(hosts, workload), [hosts, workload]);

  return (
    <table className="provider-breakdown">
      <thead>
        <tr>
          <th scope="col">Provider</th>
          <th scope="col">Input / 1M</th>
          <th scope="col">Output / 1M</th>
          <th scope="col">Cache read / 1M</th>
          <th scope="col">Context</th>
          <th scope="col">Monthly bill</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.price.id}>
            <td>{row.price.provider}</td>
            <td>{formatRate(row.price.inputPricePerMToken)}</td>
            <td>{formatRate(row.price.outputPricePerMToken)}</td>
            <td>{formatRate(row.price.cacheReadPricePerMToken)}</td>
            <td>{formatContext(row.price.contextLength)}</td>
            <td>{formatUsd(row.monthlyBill)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
