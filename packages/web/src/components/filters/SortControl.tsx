import type { SortDefinition, SortRegistry } from "@aitariff/core";
import type React from "react";
import { Button } from "../ui/button.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select.js";

export type SortDirection = "asc" | "desc";

export interface SortControlProps {
  field: string;
  direction: SortDirection;
  onChangeField: (field: string) => void;
  onToggleDirection: () => void;
  registry?: SortRegistry;
}

export function SortControl({
  field,
  direction,
  onChangeField,
  onToggleDirection,
  registry,
}: SortControlProps): React.JSX.Element {
  const definitions: SortDefinition[] = registry?.list() ?? [
    { id: "blended", label: "Blended Rate (3:1)", comparator: () => 0 },
    { id: "input", label: "Input Rate", comparator: () => 0 },
    { id: "output", label: "Output Rate", comparator: () => 0 },
  ];

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-zinc-500 dark:text-zinc-400">Sort by</span>
      <Select value={field} onValueChange={onChangeField}>
        <SelectTrigger aria-label="Sort by" className="font-medium">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {definitions.map((def) => (
            <SelectItem key={def.id} value={def.id}>
              {def.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="outline"
        onClick={onToggleDirection}
        title="Toggle ascending / descending"
        className="px-2.5 py-1.5 font-medium text-zinc-700 dark:text-zinc-300"
      >
        {direction === "asc" ? "▲ Asc" : "▼ Desc"}
      </Button>
    </div>
  );
}
