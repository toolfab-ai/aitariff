import {
  blendedPrice,
  computeMonthlyBill,
  type ModelPrice,
  type SortKey,
  sortModels,
  type WorkloadInput,
} from "@aitariff/core";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type React from "react";
import { useMemo } from "react";
import { cn } from "../../lib/utils.js";
import type { SortDirection } from "../filters/SortControl.js";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table.js";
import { formatContext, formatRate, formatUsd } from "./ProviderBreakdownTable.js";

export interface ComparisonTableProps {
  models: ModelPrice[];
  sortField: SortKey;
  sortDirection: SortDirection;
  onSort: (field: SortKey, direction: SortDirection) => void;
  workload?: WorkloadInput | undefined;
}

interface SortableColumn {
  key: SortKey;
  label: string;
}

const SORTABLE_COLUMNS: SortableColumn[] = [
  { key: "input", label: "Input Price / 1M" },
  { key: "output", label: "Output Price / 1M" },
  { key: "blended", label: "Blended Price / 1M" },
];

export function ComparisonTable({
  models,
  sortField,
  sortDirection,
  onSort,
  workload,
}: ComparisonTableProps): React.JSX.Element {
  const sortedModels = useMemo(
    () => sortModels(models, sortField, sortDirection),
    [models, sortField, sortDirection],
  );

  if (sortedModels.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        No models match your criteria
      </div>
    );
  }

  const handleSort = (key: SortKey): void => {
    if (key === sortField) {
      onSort(key, sortDirection === "asc" ? "desc" : "asc");
      return;
    }
    onSort(key, "asc");
  };

  const ariaSortFor = (key: SortKey): "ascending" | "descending" | "none" => {
    if (key !== sortField) return "none";
    return sortDirection === "asc" ? "ascending" : "descending";
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Model ID</TableHead>
            <TableHead>Canonical Name</TableHead>
            <TableHead>Provider</TableHead>
            <TableHead className="text-right">Context Length</TableHead>
            {SORTABLE_COLUMNS.map((column) => {
              const isActive = column.key === sortField;
              const Icon = !isActive ? ArrowUpDown : sortDirection === "asc" ? ArrowUp : ArrowDown;
              return (
                <TableHead
                  key={column.key}
                  aria-sort={ariaSortFor(column.key)}
                  className="text-right"
                >
                  <button
                    type="button"
                    onClick={() => handleSort(column.key)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 font-semibold uppercase hover:text-zinc-900 dark:hover:text-zinc-100",
                      isActive && "text-zinc-900 dark:text-zinc-100",
                    )}
                  >
                    <span>{column.label}</span>
                    <Icon aria-hidden className="size-3" />
                  </button>
                </TableHead>
              );
            })}
            {workload && <TableHead className="text-right">Monthly Bill</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedModels.map((model) => (
            <TableRow key={`${model.provider}:${model.id}`}>
              <TableCell className="font-mono">{model.id}</TableCell>
              <TableCell>{model.canonicalName}</TableCell>
              <TableCell>{model.provider}</TableCell>
              <TableCell className="text-right font-mono">
                {formatContext(model.contextLength)}
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatRate(model.inputPricePerMToken)}
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatRate(model.outputPricePerMToken)}
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatRate(blendedPrice(model))}
              </TableCell>
              {workload && (
                <TableCell className="text-right font-mono">
                  {formatUsd(computeMonthlyBill(model, workload).totalMonthlyCost)}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
