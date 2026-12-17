import type React from "react";
import { Button } from "../ui/button.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select.js";

export type SortField = "input" | "output" | "blended";
export type SortDirection = "asc" | "desc";

export interface SortControlProps {
  field: SortField;
  direction: SortDirection;
  onChangeField: (field: SortField) => void;
  onToggleDirection: () => void;
}

export function SortControl({
  field,
  direction,
  onChangeField,
  onToggleDirection,
}: SortControlProps): React.JSX.Element {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-zinc-500 dark:text-zinc-400">Sort by</span>
      <Select value={field} onValueChange={(value) => onChangeField(value as SortField)}>
        <SelectTrigger aria-label="Sort by" className="font-medium">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="blended">Blended Rate (3:1)</SelectItem>
          <SelectItem value="input">Input Rate</SelectItem>
          <SelectItem value="output">Output Rate</SelectItem>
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
