import type React from "react";

export interface FilterPanelProps {
  availableProviders: string[];
  selectedProviders: string[];
  onToggleProvider: (provider: string) => void;
  requireVision: boolean;
  onToggleVision: (enabled: boolean) => void;
  minContextTokens: number;
  onChangeMinContext: (tokens: number) => void;
}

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
        <div className="mt-2 flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
          {availableProviders.map((provider) => {
            const isSelected = selectedProviders.includes(provider);
            return (
              <button
                type="button"
                key={provider}
                aria-pressed={isSelected}
                onClick={() => onToggleProvider(provider)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs transition ${
                  isSelected
                    ? "border-zinc-900 bg-zinc-900 font-medium text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                }`}
              >
                {provider}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={requireVision}
            onChange={(e) => onToggleVision(e.target.checked)}
            className="size-4 cursor-pointer rounded border-zinc-300 accent-zinc-900 dark:border-zinc-600 dark:accent-zinc-100"
          />
          Vision capable only
        </label>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-zinc-500 dark:text-zinc-400">Min context</span>
          <input
            type="range"
            min={0}
            max={200000}
            step={8000}
            value={minContextTokens}
            onChange={(e) => onChangeMinContext(Number(e.target.value))}
            className="w-28 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
          />
          <span className="w-12 text-right font-mono text-zinc-700 tabular-nums dark:text-zinc-300">
            {(minContextTokens / 1000).toFixed(0)}k
          </span>
        </div>
      </div>
    </div>
  );
}
