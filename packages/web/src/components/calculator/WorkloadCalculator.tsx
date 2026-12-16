import type { WorkloadInput } from "@llm-comparator/core";
import { WORKLOAD_PRESETS } from "./presets.js";

export interface WorkloadCalculatorProps {
  workload: WorkloadInput;
  onChange: (updated: WorkloadInput) => void;
}

export function WorkloadCalculator({
  workload,
  onChange,
}: WorkloadCalculatorProps): React.JSX.Element {
  return (
    <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          Workload Cost Modeling
        </h4>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-gray-400 mr-1">Presets:</span>
          {WORKLOAD_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.id}
              onClick={() => onChange(preset.workload)}
              className="text-xs px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium cursor-pointer transition"
              title={preset.description}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div>
          <label className="block text-gray-500 mb-1" htmlFor="req-slider">
            Monthly Requests:{" "}
            <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
              {workload.requestsPerMonth.toLocaleString()}
            </span>
          </label>
          <input
            id="req-slider"
            type="range"
            min={1000}
            max={500000}
            step={1000}
            value={workload.requestsPerMonth}
            onChange={(e) =>
              onChange({
                ...workload,
                requestsPerMonth: Math.max(1, Number(e.target.value)),
              })
            }
            className="w-full cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-gray-500 mb-1" htmlFor="in-tokens-slider">
            Avg Input Tokens:{" "}
            <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
              {workload.inputTokens.toLocaleString()}
            </span>
          </label>
          <input
            id="in-tokens-slider"
            type="range"
            min={100}
            max={64000}
            step={100}
            value={workload.inputTokens}
            onChange={(e) =>
              onChange({
                ...workload,
                inputTokens: Math.max(0, Number(e.target.value)),
              })
            }
            className="w-full cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-gray-500 mb-1" htmlFor="out-tokens-slider">
            Avg Output Tokens:{" "}
            <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
              {workload.outputTokens.toLocaleString()}
            </span>
          </label>
          <input
            id="out-tokens-slider"
            type="range"
            min={50}
            max={16000}
            step={50}
            value={workload.outputTokens}
            onChange={(e) =>
              onChange({
                ...workload,
                outputTokens: Math.max(0, Number(e.target.value)),
              })
            }
            className="w-full cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-gray-500 mb-1" htmlFor="cache-hit-slider">
            Prompt Cache Hit:{" "}
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {(workload.cacheHitRate * 100).toFixed(0)}%
            </span>
          </label>
          <input
            id="cache-hit-slider"
            type="range"
            min={0}
            max={0.95}
            step={0.05}
            value={workload.cacheHitRate}
            onChange={(e) =>
              onChange({
                ...workload,
                cacheHitRate: Math.min(0.95, Math.max(0, Number(e.target.value))),
              })
            }
            className="w-full cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
