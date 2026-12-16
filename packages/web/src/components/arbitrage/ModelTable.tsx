import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "@llm-comparator/core";
import { ArbitrageCard } from "./ArbitrageCard.js";

export interface ModelTableProps {
  models: ModelPrice[];
  workload?: WorkloadInput | undefined;
  onSelectBill?: ((bill: WorkloadBillResult, price: ModelPrice) => void) | undefined;
}

export function ModelTable({ models, workload, onSelectBill }: ModelTableProps) {
  const grouped = new Map<string, ModelPrice[]>();
  for (const model of models) {
    const list = grouped.get(model.canonicalName) ?? [];
    list.push(model);
    grouped.set(model.canonicalName, list);
  }

  const canonicalGroups = Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b));

  if (canonicalGroups.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        No models match your current filters.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {canonicalGroups.map(([canonicalName, hosts]) => (
        <ArbitrageCard
          key={canonicalName}
          canonicalName={canonicalName}
          hosts={hosts}
          workload={workload}
          {...(onSelectBill !== undefined ? { onSelectBill } : {})}
        />
      ))}
    </div>
  );
}
