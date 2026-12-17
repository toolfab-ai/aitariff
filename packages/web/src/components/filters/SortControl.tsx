import type { SortDefinition, SortRegistry } from "@aitariff/core";
import type React from "react";

export type SortDirection = "asc" | "desc";

export interface SortControlProps {
  registry: SortRegistry;
  field: string;
  direction: SortDirection;
  onChangeField: (field: string) => void;
  onToggleDirection: () => void;
}

export function SortControl({
  registry,
  field,
  direction,
  onChangeField,
  onToggleDirection,
}: SortControlProps): React.JSX.Element {
  const definitions: SortDefinition[] = registry.list();
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-zinc-500 dark:text-zinc-400">Sort by</span>
      <select
        value={field}
        onChange={(e) => onChangeField(e.target.value)}
        aria-label="Sort by"
        className="cursor-pointer rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700 shadow-sm focus:ring-2 focus:ring-zinc-400/30 focus:outline-hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
      >
        {definitions.map((definition) => (
          <option key={definition.id} value={definition.id}>
            {definition.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onToggleDirection}
        className="cursor-pointer rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        title="Toggle ascending / descending"
      >
        {direction === "asc" ? "▲ Asc" : "▼ Desc"}
      </button>
    </div>
  );
}
