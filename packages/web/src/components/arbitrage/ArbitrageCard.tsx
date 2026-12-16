import {
  arbitrageSpread,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@llm-comparator/core";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { formatRate, formatUsd, ProviderBreakdownTable } from "./ProviderBreakdownTable.js";

export interface ArbitrageCardProps {
  canonicalName: string;
  hosts: ModelPrice[];
  workload: WorkloadInput;
  onSelectBill?: ((bill: WorkloadBillResult, price: ModelPrice) => void) | undefined;
}

export function ArbitrageCard({
  canonicalName,
  hosts,
  workload,
  onSelectBill,
}: ArbitrageCardProps) {
  const [expanded, setExpanded] = useState(false);
  const spread = arbitrageSpread(hosts, workload);

  return (
    <article
      className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
      data-canonical={canonicalName}
    >
      <header className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {canonicalName}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Cheapest:{" "}
            <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
              {spread.cheapestProvider}
            </strong>{" "}
            at <span className="font-mono">{formatUsd(spread.minMonthlyCost)}/mo</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-600/20 ring-inset dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/20"
            data-spread={spread.spreadPercentage}
          >
            {Math.round(spread.spreadPercentage)}% spread
          </span>
          <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium text-zinc-600 ring-1 ring-zinc-500/10 ring-inset dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-400/10">
            {spread.hostCount} {spread.hostCount === 1 ? "host" : "hosts"}
          </span>
          <span className="font-mono text-zinc-500 dark:text-zinc-400">
            {formatRate(spread.minMonthlyCost)} – {formatRate(spread.maxMonthlyCost)}
          </span>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {expanded ? "Hide hosts" : "View hosts"}
            {expanded ? (
              <ChevronUp aria-hidden className="size-3.5" />
            ) : (
              <ChevronDown aria-hidden className="size-3.5" />
            )}
          </button>
        </div>
      </header>

      {expanded && (
        <div className="border-t border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-950/40">
          <ProviderBreakdownTable hosts={hosts} workload={workload} onSelectBill={onSelectBill} />
        </div>
      )}
    </article>
  );
}
