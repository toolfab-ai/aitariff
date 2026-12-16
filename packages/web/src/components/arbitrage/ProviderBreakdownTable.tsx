import {
  blendedPrice,
  computeMonthlyBill,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@llm-comparator/core";
import { useMemo } from "react";

export interface ProviderBreakdownTableProps {
  hosts: ModelPrice[];
  workload?: WorkloadInput | undefined;
  onSelectBill?: ((bill: WorkloadBillResult, price: ModelPrice) => void) | undefined;
}

export interface ProviderBreakdownRow {
  price: ModelPrice;
  bill?: WorkloadBillResult;
  blended: number;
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
  workload?: WorkloadInput,
): ProviderBreakdownRow[] {
  if (workload) {
    return hosts
      .map((price) => ({
        price,
        bill: computeMonthlyBill(price, workload),
        blended: blendedPrice(price),
      }))
      .sort(
        (a, b) =>
          (a.bill?.totalMonthlyCost ?? 0) - (b.bill?.totalMonthlyCost ?? 0) ||
          a.price.id.localeCompare(b.price.id),
      );
  }

  return hosts
    .map((price) => ({
      price,
      blended: blendedPrice(price),
    }))
    .sort((a, b) => a.blended - b.blended || a.price.id.localeCompare(b.price.id));
}

export function ProviderBreakdownTable({
  hosts,
  workload,
  onSelectBill,
}: ProviderBreakdownTableProps) {
  const rows = useMemo(() => buildBreakdownRows(hosts, workload), [hosts, workload]);

  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-zinc-200/80 dark:border-zinc-800/80">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50/75 font-semibold text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-400">
            <th scope="col" className="px-3 py-2.5">
              Model
            </th>
            <th scope="col" className="px-3 py-2.5">
              Provider
            </th>
            <th scope="col" className="px-3 py-2.5">
              Input / 1M
            </th>
            <th scope="col" className="px-3 py-2.5">
              Output / 1M
            </th>
            <th scope="col" className="px-3 py-2.5">
              Cache Read / 1M
            </th>
            <th scope="col" className="px-3 py-2.5">
              Context
            </th>
            <th scope="col" className="px-3 py-2.5 text-right">
              {workload ? "Monthly Bill" : "Blended Rate (3:1)"}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 font-mono text-zinc-700 dark:divide-zinc-800/60 dark:text-zinc-300">
          {rows.map((row) => (
            <tr
              key={row.price.id}
              className="transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30"
            >
              <td className="px-3 py-2 font-sans text-zinc-900 dark:text-zinc-100">
                <div className="break-all font-mono font-medium" title={row.price.id}>
                  {row.price.id}
                </div>
              </td>
              <td className="px-3 py-2 font-sans text-zinc-500 dark:text-zinc-400">
                {row.price.provider}
              </td>
              <td className="px-3 py-2">{formatRate(row.price.inputPricePerMToken)}</td>
              <td className="px-3 py-2">{formatRate(row.price.outputPricePerMToken)}</td>
              <td className="px-3 py-2">{formatRate(row.price.cacheReadPricePerMToken)}</td>
              <td className="px-3 py-2">{formatContext(row.price.contextLength)}</td>
              <td className="px-3 py-2 text-right font-semibold text-zinc-900 dark:text-zinc-100">
                {workload && row.bill ? (
                  onSelectBill ? (
                    <button
                      type="button"
                      onClick={() => row.bill && onSelectBill(row.bill, row.price)}
                      className="cursor-pointer rounded px-1 underline decoration-zinc-400 underline-offset-4 transition hover:text-blue-600 hover:decoration-blue-500 dark:hover:text-blue-400"
                      title="Inspect formula breakdown"
                    >
                      {formatUsd(row.bill.totalMonthlyCost)}
                    </button>
                  ) : (
                    formatUsd(row.bill.totalMonthlyCost)
                  )
                ) : (
                  <span>{formatRate(row.blended)} / 1M</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
