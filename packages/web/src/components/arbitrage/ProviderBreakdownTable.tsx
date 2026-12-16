import {
  computeMonthlyBill,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@llm-comparator/core";
import { useMemo } from "react";

export interface ProviderBreakdownTableProps {
  hosts: ModelPrice[];
  workload: WorkloadInput;
  onSelectBill?: ((bill: WorkloadBillResult, price: ModelPrice) => void) | undefined;
}

export interface ProviderBreakdownRow {
  price: ModelPrice;
  bill: WorkloadBillResult;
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

export function buildBreakdownRows(
  hosts: ModelPrice[],
  workload: WorkloadInput,
): ProviderBreakdownRow[] {
  return hosts
    .map((price) => ({
      price,
      bill: computeMonthlyBill(price, workload),
    }))
    .sort(
      (a, b) =>
        a.bill.totalMonthlyCost - b.bill.totalMonthlyCost ||
        a.price.provider.localeCompare(b.price.provider),
    );
}

export function ProviderBreakdownTable({
  hosts,
  workload,
  onSelectBill,
}: ProviderBreakdownTableProps) {
  const rows = useMemo(() => buildBreakdownRows(hosts, workload), [hosts, workload]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] border-collapse text-left text-xs">
        <thead className="text-zinc-500 dark:text-zinc-400">
          <tr className="border-b border-zinc-200 dark:border-zinc-800">
            <th scope="col" className="px-4 py-2 font-semibold">
              Provider
            </th>
            <th scope="col" className="px-4 py-2 text-right font-semibold">
              Input / 1M
            </th>
            <th scope="col" className="px-4 py-2 text-right font-semibold">
              Output / 1M
            </th>
            <th scope="col" className="px-4 py-2 text-right font-semibold">
              Cache read / 1M
            </th>
            <th scope="col" className="px-4 py-2 text-right font-semibold">
              Context
            </th>
            <th scope="col" className="px-4 py-2 text-right font-semibold">
              Monthly bill
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {rows.map((row) => (
            <tr
              key={row.price.id}
              className="transition hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50"
            >
              <td className="px-4 py-2.5 font-medium text-zinc-800 dark:text-zinc-200">
                {row.price.provider}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                {formatRate(row.price.inputPricePerMToken)}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                {formatRate(row.price.outputPricePerMToken)}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                {formatRate(row.price.cacheReadPricePerMToken)}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                {formatContext(row.price.contextLength)}
              </td>
              <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">
                {onSelectBill ? (
                  <button
                    type="button"
                    onClick={() => onSelectBill(row.bill, row.price)}
                    className="cursor-pointer rounded px-1 underline decoration-zinc-400 underline-offset-4 transition hover:text-blue-600 hover:decoration-blue-500 dark:hover:text-blue-400"
                    title="Inspect formula breakdown"
                  >
                    {formatUsd(row.bill.totalMonthlyCost)}
                  </button>
                ) : (
                  formatUsd(row.bill.totalMonthlyCost)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
