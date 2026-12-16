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
    <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm space-y-4">
      <div>
        <span className="text-xs font-semibold uppercase text-gray-500 tracking-wider">
          Providers
        </span>
        <div className="flex flex-wrap gap-1.5 mt-2 max-h-32 overflow-y-auto">
          {availableProviders.map((provider) => {
            const isSelected = selectedProviders.includes(provider);
            return (
              <button
                type="button"
                key={provider}
                onClick={() => onToggleProvider(provider)}
                className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                  isSelected
                    ? "bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950 dark:border-blue-400 dark:text-blue-300 font-medium"
                    : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
                }`}
              >
                {provider}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700 dark:text-gray-300">
          <input
            type="checkbox"
            checked={requireVision}
            onChange={(e) => onToggleVision(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          Vision capable only
        </label>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-gray-500">Min Context:</span>
          <input
            type="range"
            min={0}
            max={200000}
            step={8000}
            value={minContextTokens}
            onChange={(e) => onChangeMinContext(Number(e.target.value))}
            className="w-28 cursor-pointer"
          />
          <span className="font-mono text-gray-700 dark:text-gray-300 w-12 text-right">
            {(minContextTokens / 1000).toFixed(0)}k
          </span>
        </div>
      </div>
    </div>
  );
}
