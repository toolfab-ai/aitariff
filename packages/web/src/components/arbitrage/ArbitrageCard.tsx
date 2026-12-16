import {
  arbitrageSpread,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@llm-comparator/core";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { formatRate, formatUsd, ProviderBreakdownTable } from "./ProviderBreakdownTable.js";

export interface ArbitrageCardProps {
  canonicalName: string;
  hosts: ModelPrice[];
  workload?: WorkloadInput | undefined;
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
      className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-xs transition hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
      data-canonical={canonicalName}
    >
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-zinc-900 text-sm tracking-tight dark:text-zinc-100">
              {canonicalName}
            </h3>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-medium text-[11px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {spread.hostCount} {spread.hostCount === 1 ? "host" : "hosts"}
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Cheapest:{" "}
            <strong className="font-medium text-emerald-600 dark:text-emerald-400">
              {spread.cheapestProvider}
            </strong>{" "}
            at{" "}
            {workload
              ? `${formatUsd(spread.minMonthlyCost)}/mo`
              : `${formatRate(spread.minMonthlyCost)} / 1M`}
          </p>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="text-right">
            <div className="text-[11px] text-zinc-400 dark:text-zinc-500">Spread Variance</div>
            <span
              className={`inline-block font-bold text-xs ${
                spread.spreadPercentage > 50
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-zinc-700 dark:text-zinc-300"
              }`}
            >
              {Math.round(spread.spreadPercentage)}% spread
            </span>
          </div>

          <div className="min-w-[110px] text-right">
            <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
              {workload ? "Monthly Bill" : "Blended Rate (3:1)"}
            </div>
            <div className="font-bold font-mono text-sm text-zinc-900 dark:text-zinc-100">
              {formatRate(spread.minMonthlyCost)}
              {spread.minMonthlyCost !== spread.maxMonthlyCost && (
                <span className="ml-1 font-normal font-sans text-xs text-zinc-400">
                  – {formatRate(spread.maxMonthlyCost)}
                </span>
              )}
              {!workload && (
                <span className="ml-1 text-[11px] font-sans font-normal text-zinc-400">/ 1M</span>
              )}
            </div>
          </div>

          <button
            type="button"
            className="flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-xs text-zinc-700 shadow-2xs transition hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            <span>{expanded ? "Hide hosts" : "View hosts"}</span>
            <ChevronDown
              aria-hidden
              className={`size-3.5 transition-transform duration-150 ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </header>

      {expanded && (
        <ProviderBreakdownTable hosts={hosts} workload={workload} onSelectBill={onSelectBill} />
      )}
    </article>
  );
}
