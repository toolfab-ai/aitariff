import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "@llm-comparator/core";
import { ArbitrageCard } from "./ArbitrageCard.js";

export interface ModelTableProps {
  models: ModelPrice[];
  workload: WorkloadInput;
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
    return <div className="model-table-empty">No models match your current filters.</div>;
  }

  return (
    <div className="model-table">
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
