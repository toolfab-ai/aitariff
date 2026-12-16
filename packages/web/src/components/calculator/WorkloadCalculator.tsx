import type { WorkloadInput } from "@llm-comparator/core";
import { WORKLOAD_PRESETS } from "./presets.js";

export interface WorkloadCalculatorProps {
  workload: WorkloadInput;
  onChange: (updated: WorkloadInput) => void;
}

const SLIDER_CLASS = "w-full cursor-pointer accent-zinc-900 dark:accent-zinc-100";

export function WorkloadCalculator({
  workload,
  onChange,
}: WorkloadCalculatorProps): React.JSX.Element {
  return (
    <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
        <h4 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Workload Cost Modeling
        </h4>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-zinc-400 dark:text-zinc-500">Presets</span>
          {WORKLOAD_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.id}
              onClick={() => onChange(preset.workload)}
              className="cursor-pointer rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              title={preset.description}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-zinc-500 dark:text-zinc-400" htmlFor="req-slider">
            Monthly Requests:{" "}
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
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
            className={SLIDER_CLASS}
          />
        </div>

        <div>
          <label className="mb-1 block text-zinc-500 dark:text-zinc-400" htmlFor="in-tokens-slider">
            Avg Input Tokens:{" "}
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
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
            className={SLIDER_CLASS}
          />
        </div>

        <div>
          <label
            className="mb-1 block text-zinc-500 dark:text-zinc-400"
            htmlFor="out-tokens-slider"
          >
            Avg Output Tokens:{" "}
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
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
            className={SLIDER_CLASS}
          />
        </div>

        <div>
          <label className="mb-1 block text-zinc-500 dark:text-zinc-400" htmlFor="cache-hit-slider">
            Prompt Cache Hit:{" "}
            <span className="font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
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
            className="w-full cursor-pointer accent-emerald-600 dark:accent-emerald-400"
          />
        </div>
      </div>
    </div>
  );
}
