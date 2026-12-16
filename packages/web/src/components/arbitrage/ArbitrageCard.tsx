import {
  arbitrageSpread,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@llm-comparator/core";
import type React from "react";
import { useState } from "react";
import { ProviderBreakdownTable } from "./ProviderBreakdownTable.js";

export interface ArbitrageCardProps {
  canonicalName: string;
  prices: ModelPrice[];
  workload: WorkloadInput;
  onSelectBill?: (bill: WorkloadBillResult, price: ModelPrice) => void;
}

export function ArbitrageCard({
  canonicalName,
  prices,
  workload,
  onSelectBill,
}: ArbitrageCardProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const spread = arbitrageSpread(prices, workload);

  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-gray-900 shadow-sm transition hover:border-gray-300 dark:hover:border-gray-700">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              {canonicalName}
            </h3>
            <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full font-medium">
              {spread.hostCount} {spread.hostCount === 1 ? "host" : "hosts"}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Lowest host:{" "}
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {spread.cheapestProvider}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-xs text-gray-500">Spread Variance</div>
            <div
              className={`text-sm font-bold ${
                spread.spreadPercentage > 50
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-gray-700 dark:text-gray-300"
              }`}
            >
              {spread.spreadPercentage.toFixed(0)}%
            </div>
          </div>

          <div className="text-right min-w-[100px]">
            <div className="text-xs text-gray-500">Monthly Bill</div>
            <div className="text-base font-bold font-mono text-gray-900 dark:text-gray-100">
              ${spread.minMonthlyCost.toFixed(2)}
              {spread.minMonthlyCost !== spread.maxMonthlyCost && (
                <span className="text-xs font-normal text-gray-400 font-sans ml-1">
                  – ${spread.maxMonthlyCost.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-xs font-medium px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition"
          >
            {expanded ? "Hide Hosts" : "View Hosts"}
          </button>
        </div>
      </div>

      {expanded && (
        <ProviderBreakdownTable prices={prices} workload={workload} onSelectBill={onSelectBill} />
      )}
    </div>
  );
}
