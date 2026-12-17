import type { ActiveFilterValues, FilterDefinition, FilterRegistry } from "@aitariff/core";
import type React from "react";
import { Checkbox } from "../ui/checkbox.js";
import { Slider } from "../ui/slider.js";

export interface FilterPanelProps {
  registry: FilterRegistry;
  values: ActiveFilterValues;
  onChange: (definition: FilterDefinition<unknown>, value: unknown) => void;
}

const CHIP_CLASS_ACTIVE =
  "border-zinc-900 bg-zinc-900 font-medium text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900";
const CHIP_CLASS_INACTIVE =
  "border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100";

export function FilterPanel({ registry, values, onChange }: FilterPanelProps): React.JSX.Element {
  const definitions = registry.list();
  const multiDefinitions = definitions.filter((definition) => definition.type === "multi");
  const inlineDefinitions = definitions.filter((definition) => definition.type !== "multi");

  return (
    <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {multiDefinitions.map((definition) => (
        <MultiFilter
          key={definition.id}
          definition={definition}
          selected={toStringArray(values[definition.id])}
          onChange={onChange}
        />
      ))}

      {inlineDefinitions.length > 0 && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 pt-3 dark:border-zinc-800 ${
            multiDefinitions.length > 0 ? "border-t border-zinc-100" : ""
          }`}
        >
          {inlineDefinitions.map((definition) => {
            if (definition.type === "boolean") {
              return (
                <BooleanFilter
                  key={definition.id}
                  definition={definition}
                  checked={values[definition.id] === true}
                  onChange={onChange}
                />
              );
            }
            if (definition.type === "range") {
              return (
                <RangeFilter
                  key={definition.id}
                  definition={definition}
                  value={toNumber(values[definition.id], definition.min ?? 0)}
                  onChange={onChange}
                />
              );
            }
            return (
              <SelectFilter
                key={definition.id}
                definition={definition}
                value={
                  typeof values[definition.id] === "string" ? String(values[definition.id]) : ""
                }
                onChange={onChange}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

interface MultiFilterProps {
  definition: FilterDefinition<unknown>;
  selected: string[];
  onChange: (definition: FilterDefinition<unknown>, value: unknown) => void;
}

function MultiFilter({ definition, selected, onChange }: MultiFilterProps): React.JSX.Element {
  const options = definition.options ?? [];
  return (
    <div>
      <span className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
        {definition.label}
      </span>
      <div className="mt-2 flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
        {options.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              type="button"
              key={option.value}
              aria-pressed={isSelected}
              onClick={() => {
                const next = isSelected
                  ? selected.filter((value) => value !== option.value)
                  : [...selected, option.value];
                onChange(definition, next);
              }}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs transition ${
                isSelected ? CHIP_CLASS_ACTIVE : CHIP_CLASS_INACTIVE
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface BooleanFilterProps {
  definition: FilterDefinition<unknown>;
  checked: boolean;
  onChange: (definition: FilterDefinition<unknown>, value: unknown) => void;
}

function BooleanFilter({ definition, checked, onChange }: BooleanFilterProps): React.JSX.Element {
  const id = `filter-${definition.id}`;
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300"
    >
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(val) => onChange(definition, val === true)}
      />
      {definition.label}
    </label>
  );
}

interface RangeFilterProps {
  definition: FilterDefinition<unknown>;
  value: number;
  onChange: (definition: FilterDefinition<unknown>, value: unknown) => void;
}

function RangeFilter({ definition, value, onChange }: RangeFilterProps): React.JSX.Element {
  const labelId = `filter-${definition.id}-label`;
  return (
    <div className="flex items-center gap-3 text-xs">
      <span id={labelId} className="text-zinc-500 dark:text-zinc-400">
        {definition.label}
      </span>
      <Slider
        aria-labelledby={labelId}
        min={definition.min ?? 0}
        max={definition.max}
        step={definition.step}
        value={[value]}
        onValueChange={([next]) => {
          if (next !== undefined) onChange(definition, next);
        }}
        className="w-28"
      />
      <span className="w-12 text-right font-mono text-zinc-700 tabular-nums dark:text-zinc-300">
        {(value / 1000).toFixed(0)}k
      </span>
    </div>
  );
}

interface SelectFilterProps {
  definition: FilterDefinition<unknown>;
  value: string;
  onChange: (definition: FilterDefinition<unknown>, value: unknown) => void;
}

function SelectFilter({ definition, value, onChange }: SelectFilterProps): React.JSX.Element {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-zinc-500 dark:text-zinc-400">{definition.label}</span>
      <select
        value={value}
        onChange={(e) => onChange(definition, e.target.value || undefined)}
        aria-label={definition.label}
        className="cursor-pointer rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
      >
        <option value="">All</option>
        {(definition.options ?? []).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function toNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
