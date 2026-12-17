import {
  arbitrageSpread,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@aitariff/core";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Badge } from "../ui/badge.js";
import { Button } from "../ui/button.js";
import { Card } from "../ui/card.js";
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
    <Card asChild className="p-4 transition hover:border-zinc-300 dark:hover:border-zinc-700">
      <article data-canonical={canonicalName}>
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-zinc-900 text-sm tracking-tight dark:text-zinc-100">
                {canonicalName}
              </h3>
              <Badge>
                {spread.hostCount} {spread.hostCount === 1 ? "host" : "hosts"}
              </Badge>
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

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="px-2.5 py-1.5 font-medium text-zinc-700 dark:text-zinc-300"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
            >
              <span>{expanded ? "Hide hosts" : "View hosts"}</span>
              <ChevronDown
                aria-hidden
                className={`size-3.5 transition-transform duration-150 ${expanded ? "rotate-180" : ""}`}
              />
            </Button>
          </div>
        </header>

        {expanded && (
          <ProviderBreakdownTable hosts={hosts} workload={workload} onSelectBill={onSelectBill} />
        )}
      </article>
    </Card>
  );
}
