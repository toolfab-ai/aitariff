import { parseTokenShorthand, validateCacheHitRate, type WorkloadInput } from "@aitariff/core";
import { Calculator, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button.js";
import { Input } from "../ui/input.js";
import { Slider } from "../ui/slider.js";
import { WORKLOAD_PRESETS } from "./presets.js";

const TEXT_INPUT_CLASS = "rounded-md px-2 py-1 font-mono text-xs";
const TOKEN_ERROR_MESSAGE = "Enter a token count such as 2500, 2.5K or 1M";
const CACHE_EMPTY_MESSAGE = "Enter a cache hit ratio between 0 and 0.95";

export interface WorkloadCalculatorProps {
  workload: WorkloadInput;
  isCustomWorkload: boolean;
  onChange: (updated: WorkloadInput) => void;
  onReset: () => void;
  onCacheHitValidityChange?: ((valid: boolean) => void) | undefined;
  /** Prefix for DOM ids, so several calculators can render on one page. */
  idPrefix?: string;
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
      <Input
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
  idPrefix = "",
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
            <Button
              type="button"
              key={preset.id}
              variant="outline"
              size="sm"
              onClick={() => onChange(preset.workload)}
              title={preset.description}
              className="bg-zinc-50 font-medium dark:bg-zinc-800/60"
            >
              {preset.name}
            </Button>
          ))}
          {isCustomWorkload && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onReset}
              title="Reset to standard rates per 1M tokens"
              className="font-medium text-zinc-600 dark:text-zinc-400"
            >
              <RotateCcw className="size-3" />
              <span>Reset ($/1M)</span>
            </Button>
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
          <span
            id={`${idPrefix}req-slider-label`}
            className="mb-1 block text-zinc-500 dark:text-zinc-400"
          >
            Monthly Requests:{" "}
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {workload.requestsPerMonth.toLocaleString()}
            </span>
          </span>
          <Slider
            aria-labelledby={`${idPrefix}req-slider-label`}
            min={1000}
            max={500000}
            step={1000}
            value={[workload.requestsPerMonth]}
            onValueChange={([next]) =>
              onChange({
                ...workload,
                requestsPerMonth: Math.max(1, next ?? workload.requestsPerMonth),
              })
            }
          />
        </div>

        <div>
          <span
            id={`${idPrefix}in-tokens-slider-label`}
            className="mb-1 block text-zinc-500 dark:text-zinc-400"
          >
            Avg Input Tokens:{" "}
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {workload.inputTokens.toLocaleString()}
            </span>
          </span>
          <Slider
            aria-labelledby={`${idPrefix}in-tokens-slider-label`}
            min={100}
            max={64000}
            step={100}
            value={[workload.inputTokens]}
            onValueChange={([next]) =>
              onChange({
                ...workload,
                inputTokens: Math.max(0, next ?? workload.inputTokens),
              })
            }
          />
          <TokenShorthandInput
            id={`${idPrefix}in-tokens-input`}
            label="Input tokens (e.g. 2.5K, 1M)"
            value={workload.inputTokens}
            onCommit={(value) => onChange({ ...workload, inputTokens: value })}
          />
        </div>

        <div>
          <span
            id={`${idPrefix}out-tokens-slider-label`}
            className="mb-1 block text-zinc-500 dark:text-zinc-400"
          >
            Avg Output Tokens:{" "}
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {workload.outputTokens.toLocaleString()}
            </span>
          </span>
          <Slider
            aria-labelledby={`${idPrefix}out-tokens-slider-label`}
            min={50}
            max={16000}
            step={50}
            value={[workload.outputTokens]}
            onValueChange={([next]) =>
              onChange({
                ...workload,
                outputTokens: Math.max(0, next ?? workload.outputTokens),
              })
            }
          />
          <TokenShorthandInput
            id={`${idPrefix}out-tokens-input`}
            label="Output tokens (e.g. 2.5K, 1M)"
            value={workload.outputTokens}
            onCommit={(value) => onChange({ ...workload, outputTokens: value })}
          />
        </div>

        <div>
          <label
            className="mb-1 block text-zinc-500 dark:text-zinc-400"
            htmlFor={`${idPrefix}cache-hit-input`}
          >
            Cache Hit Ratio (0–0.95)
          </label>
          <Input
            id={`${idPrefix}cache-hit-input`}
            type="text"
            inputMode="decimal"
            value={cacheDraft}
            onChange={(e) => handleCacheChange(e.target.value)}
            aria-invalid={cacheError !== null}
            aria-describedby={cacheError !== null ? `${idPrefix}cache-hit-input-error` : undefined}
            className={TEXT_INPUT_CLASS}
          />
          {cacheError !== null && (
            <p
              id={`${idPrefix}cache-hit-input-error`}
              role="alert"
              className="mt-1 text-[11px] text-red-600 dark:text-red-400"
            >
              {cacheError}. Monthly cost is not calculated for this value.
            </p>
          )}
        </div>

        <div>
          <span
            id={`${idPrefix}cache-hit-slider-label`}
            className="mb-1 block text-zinc-500 dark:text-zinc-400"
          >
            Prompt Cache Hit:{" "}
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {(workload.cacheHitRate * 100).toFixed(0)}%
            </span>
          </span>
          <Slider
            aria-labelledby={`${idPrefix}cache-hit-slider-label`}
            min={0}
            max={0.95}
            step={0.05}
            value={[workload.cacheHitRate]}
            onValueChange={([next]) =>
              onChange({
                ...workload,
                cacheHitRate: Math.min(0.95, Math.max(0, next ?? workload.cacheHitRate)),
              })
            }
          />
        </div>
      </div>
    </div>
  );
}
