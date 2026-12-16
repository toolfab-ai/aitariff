import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "@llm-comparator/core";
import type React from "react";
import { ArbitrageCard } from "./ArbitrageCard.js";

export interface ModelTableProps {
  models: ModelPrice[];
  workload: WorkloadInput;
  onSelectBill?: (bill: WorkloadBillResult, price: ModelPrice) => void;
}

export function ModelTable({ models, workload, onSelectBill }: ModelTableProps): React.JSX.Element {
  // Group models by canonicalName
  const grouped = new Map<string, ModelPrice[]>();
  for (const model of models) {
    const list = grouped.get(model.canonicalName) ?? [];
    list.push(model);
    grouped.set(model.canonicalName, list);
  }

  const canonicalGroups = Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b));

  if (canonicalGroups.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-gray-200 dark:border-gray-800 rounded-lg text-gray-500">
        No models match your current filters.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {canonicalGroups.map(([canonicalName, prices]) => (
        <ArbitrageCard
          key={canonicalName}
          canonicalName={canonicalName}
          prices={prices}
          workload={workload}
          onSelectBill={onSelectBill}
        />
      ))}
    </div>
  );
}
