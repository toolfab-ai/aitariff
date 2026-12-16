import type React from "react";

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
      <span className="text-gray-500">Sort by:</span>
      <select
        value={field}
        onChange={(e) => onChangeField(e.target.value as SortField)}
        className="px-2.5 py-1.5 rounded border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 font-medium cursor-pointer"
      >
        <option value="blended">Blended Rate (3:1)</option>
        <option value="input">Input Rate</option>
        <option value="output">Output Rate</option>
      </select>
      <button
        type="button"
        onClick={onToggleDirection}
        className="px-2.5 py-1.5 rounded border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium cursor-pointer"
        title="Toggle ascending / descending"
      >
        {direction === "asc" ? "▲ Asc" : "▼ Desc"}
      </button>
    </div>
  );
}
