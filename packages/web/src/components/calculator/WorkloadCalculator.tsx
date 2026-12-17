import { parseTokenShorthand, validateCacheHitRate, type WorkloadInput } from "@aitariff/core";
import { Calculator, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { WORKLOAD_PRESETS } from "./presets.js";

const SLIDER_CLASS = "w-full cursor-pointer accent-zinc-900 dark:accent-zinc-100";
const TEXT_INPUT_CLASS =
  "w-full rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";
const TOKEN_ERROR_MESSAGE = "Enter a token count such as 2500, 2.5K or 1M";
const CACHE_EMPTY_MESSAGE = "Enter a cache hit ratio between 0 and 0.95";

export interface WorkloadCalculatorProps {
  workload: WorkloadInput;
  isCustomWorkload: boolean;
  onChange: (updated: WorkloadInput) => void;
  onReset: () => void;
  onCacheHitValidityChange?: ((valid: boolean) => void) | undefined;
}

function formatTokenDraft(value: number): string {
  return String(value);
}

interface TokenShorthandInputProps {
  id: string;
  label: string;
  value: number;
  onCommit: (value: number) => void;
}

function TokenShorthandInput({ id, label, value, onCommit }: TokenShorthandInputProps) {
  const [draft, setDraft] = useState<string>(formatTokenDraft(value));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft((current) =>
      parseTokenShorthand(current) === value ? current : formatTokenDraft(value),
    );
    setError(null);
  }, [value]);

  const handleChange = (next: string) => {
    setDraft(next);
    const parsed = parseTokenShorthand(next);
    if (parsed === null) {
      setError(TOKEN_ERROR_MESSAGE);
      return;
    }
    setError(null);
    onCommit(parsed);
  };

  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-zinc-500 dark:text-zinc-400">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={draft}
        onChange={(e) => handleChange(e.target.value)}
        aria-invalid={error !== null}
        aria-describedby={error !== null ? errorId : undefined}
        className={TEXT_INPUT_CLASS}
      />
      {error !== null && (
        <p id={errorId} role="alert" className="mt-1 text-[11px] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function WorkloadCalculator({
  workload,
  isCustomWorkload,
  onChange,
  onReset,
  onCacheHitValidityChange,
}: WorkloadCalculatorProps): React.JSX.Element {
  const [cacheDraft, setCacheDraft] = useState<string>(String(workload.cacheHitRate));
  const [cacheError, setCacheError] = useState<string | null>(null);

  useEffect(() => {
    setCacheDraft((current) =>
      Number(current) === workload.cacheHitRate ? current : String(workload.cacheHitRate),
    );
    setCacheError(null);
    onCacheHitValidityChange?.(true);
  }, [workload.cacheHitRate, onCacheHitValidityChange]);

  const handleCacheChange = (next: string) => {
    setCacheDraft(next);
    const trimmed = next.trim();
    const ratio = trimmed === "" ? Number.NaN : Number(trimmed);
    const result = validateCacheHitRate(ratio);
    if (!result.valid) {
      setCacheError(
        trimmed === "" ? CACHE_EMPTY_MESSAGE : (result.error ?? "Cache hit ratio is invalid"),
      );
      onCacheHitValidityChange?.(false);
      return;
    }
    setCacheError(null);
    onCacheHitValidityChange?.(true);
    onChange({ ...workload, cacheHitRate: ratio });
  };

  return (
    <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Calculator className="size-4 text-zinc-500" />
          <h4 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            Workload Bill Simulation
          </h4>
          {!isCustomWorkload ? (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              Standard Rates ($/1M) Active
            </span>
          ) : (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              Monthly Bill Modeling Active
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400 dark:text-zinc-500">Presets:</span>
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
          {isCustomWorkload && (
            <button
              type="button"
              onClick={onReset}
              className="flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
              title="Reset to standard rates per 1M tokens"
            >
              <RotateCcw className="size-3" />
              <span>Reset ($/1M)</span>
            </button>
          )}
        </div>
      </div>

      {!isCustomWorkload && (
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          Showing standard vendor pricing per 1M tokens. Adjust sliders or select a preset to
          simulate monthly bills for your specific volume and prompt caching hit rate.
        </div>
      )}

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
          <TokenShorthandInput
            id="in-tokens-input"
            label="Input tokens (e.g. 2.5K, 1M)"
            value={workload.inputTokens}
            onCommit={(value) => onChange({ ...workload, inputTokens: value })}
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
          <TokenShorthandInput
            id="out-tokens-input"
            label="Output tokens (e.g. 2.5K, 1M)"
            value={workload.outputTokens}
            onCommit={(value) => onChange({ ...workload, outputTokens: value })}
          />
        </div>

        <div>
          <label className="mb-1 block text-zinc-500 dark:text-zinc-400" htmlFor="cache-hit-input">
            Cache Hit Ratio (0–0.95)
          </label>
          <input
            id="cache-hit-input"
            type="text"
            inputMode="decimal"
            value={cacheDraft}
            onChange={(e) => handleCacheChange(e.target.value)}
            aria-invalid={cacheError !== null}
            aria-describedby={cacheError !== null ? "cache-hit-input-error" : undefined}
            className={TEXT_INPUT_CLASS}
          />
          {cacheError !== null && (
            <p
              id="cache-hit-input-error"
              role="alert"
              className="mt-1 text-[11px] text-red-600 dark:text-red-400"
            >
              {cacheError}. Monthly cost is not calculated for this value.
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-zinc-500 dark:text-zinc-400" htmlFor="cache-hit-slider">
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
            className={SLIDER_CLASS}
          />
        </div>
      </div>
    </div>
  );
}
