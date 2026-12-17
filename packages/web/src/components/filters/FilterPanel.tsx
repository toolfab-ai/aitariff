import type React from "react";
import { Checkbox } from "../ui/checkbox.js";
import { Slider } from "../ui/slider.js";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group.js";

export interface FilterPanelProps {
  availableProviders: string[];
  selectedProviders: string[];
  onToggleProvider: (provider: string) => void;
  requireVision: boolean;
  onToggleVision: (enabled: boolean) => void;
  minContextTokens: number;
  onChangeMinContext: (tokens: number) => void;
}

const CONTEXT_LABEL_ID = "filter-min-context-label";
const VISION_ID = "filter-vision";

export function FilterPanel({
  availableProviders,
  selectedProviders,
  onToggleProvider,
  requireVision,
  onToggleVision,
  minContextTokens,
  onChangeMinContext,
}: FilterPanelProps): React.JSX.Element {
  return (
    <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div>
        <span className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Providers
        </span>
        <ToggleGroup
          type="multiple"
          aria-label="Providers"
          value={selectedProviders}
          onValueChange={(next: string[]) => {
            const added = next.find((p) => !selectedProviders.includes(p));
            const removed = selectedProviders.find((p) => !next.includes(p));
            const changed = added ?? removed;
            if (changed !== undefined) onToggleProvider(changed);
          }}
          className="mt-2 max-h-32 overflow-y-auto"
        >
          {availableProviders.map((provider) => (
            <ToggleGroupItem
              key={provider}
              value={provider}
              className="data-[state=on]:font-medium"
            >
              {provider}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <label
          htmlFor={VISION_ID}
          className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          <Checkbox
            id={VISION_ID}
            checked={requireVision}
            onCheckedChange={(checked) => onToggleVision(checked === true)}
          />
          Vision capable only
        </label>

        <div className="flex items-center gap-3 text-xs">
          <span id={CONTEXT_LABEL_ID} className="text-zinc-500 dark:text-zinc-400">
            Min context
          </span>
          <Slider
            aria-labelledby={CONTEXT_LABEL_ID}
            min={0}
            max={200000}
            step={8000}
            value={[minContextTokens]}
            onValueChange={([next]) => {
              if (next !== undefined) onChangeMinContext(next);
            }}
            className="w-28"
          />
          <span className="w-12 text-right font-mono text-zinc-700 tabular-nums dark:text-zinc-300">
            {(minContextTokens / 1000).toFixed(0)}k
          </span>
        </div>
      </div>
    </div>
  );
}
