import {
  filterModels,
  type ModelPrice,
  searchModels,
  sortModels,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@aitariff/core";
import { Moon, RefreshCw, Sun, Terminal, Zap } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { useModelCatalog } from "./catalog/useModelCatalog.js";
import { ModelTable } from "./components/arbitrage/ModelTable.js";
import { WorkloadCalculator } from "./components/calculator/WorkloadCalculator.js";
import { FilterPanel } from "./components/filters/FilterPanel.js";
import { SearchBar } from "./components/filters/SearchBar.js";
import {
  SortControl,
  type SortDirection,
  type SortField,
} from "./components/filters/SortControl.js";
import { FormulaAuditModal } from "./components/modal/FormulaAuditModal.js";
import { McpGuideModal } from "./components/modal/McpGuideModal.js";
import { useUrlState } from "./state/useUrlState.js";
import { useTheme } from "./theme/useTheme.js";

const DEFAULT_WORKLOAD: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

export function App(): React.JSX.Element {
  const { catalog, isLoading, error } = useModelCatalog();
  const [urlState, setUrlState] = useUrlState();
  const { theme, toggleTheme } = useTheme();

  const [selectedAudit, setSelectedAudit] = useState<{
    bill: WorkloadBillResult;
    price: ModelPrice;
  } | null>(null);
  const [isMcpGuideOpen, setIsMcpGuideOpen] = useState(false);
  const [isCacheHitValid, setIsCacheHitValid] = useState(true);

  const query = urlState.query ?? "";
  const selectedProviders = urlState.providers ?? [];
  const requireVision = urlState.vision ?? false;
  const minContext = urlState.ctx ?? 0;
  const sortField: SortField = urlState.sort ?? "blended";
  const sortDir: SortDirection = urlState.dir ?? "asc";

  const isCustomWorkload =
    urlState.req !== undefined ||
    urlState.in_tokens !== undefined ||
    urlState.out_tokens !== undefined ||
    urlState.cache !== undefined;

  const activeWorkload: WorkloadInput = useMemo(
    () => ({
      requestsPerMonth: urlState.req ?? DEFAULT_WORKLOAD.requestsPerMonth,
      inputTokens: urlState.in_tokens ?? DEFAULT_WORKLOAD.inputTokens,
      outputTokens: urlState.out_tokens ?? DEFAULT_WORKLOAD.outputTokens,
      cacheHitRate: urlState.cache ?? DEFAULT_WORKLOAD.cacheHitRate,
    }),
    [urlState.req, urlState.in_tokens, urlState.out_tokens, urlState.cache],
  );

  const showBills = isCustomWorkload && isCacheHitValid;

  const allModels = catalog?.models ?? [];

  const availableProviders = useMemo(() => {
    const set = new Set<string>();
    for (const m of allModels) {
      set.add(m.provider);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allModels]);

  const displayedModels = useMemo(() => {
    let list = allModels;

    if (query.trim().length > 0) {
      list = searchModels(list, query);
    }

    list = filterModels(list, {
      ...(selectedProviders.length > 0 ? { providers: selectedProviders } : {}),
      ...(requireVision ? { modalities: ["vision"] } : {}),
      ...(minContext > 0 ? { minContextLength: minContext } : {}),
    });

    list = sortModels(list, sortField, sortDir);

    return list;
  }, [allModels, query, selectedProviders, requireVision, minContext, sortField, sortDir]);

  const handleToggleProvider = (provider: string) => {
    const next = selectedProviders.includes(provider)
      ? selectedProviders.filter((p) => p !== provider)
      : [...selectedProviders, provider];
    setUrlState({ providers: next.length > 0 ? next : undefined });
  };

  const handleResetWorkload = () => {
    setUrlState({
      req: undefined,
      in_tokens: undefined,
      out_tokens: undefined,
      cache: undefined,
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Zap aria-hidden className="size-5 text-amber-500" />
              <span>AITariff</span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                MVP
              </span>
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Zero-tracking client-side cross-host LLM arbitrage calculator
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            {isLoading && (
              <span className="inline-flex animate-pulse items-center gap-1.5 text-blue-600 dark:text-blue-400">
                <RefreshCw aria-hidden className="size-3 animate-spin" />
                Updating catalog…
              </span>
            )}
            {error && (
              <span
                className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
                title={error.message}
              >
                Offline mode (cached data)
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsMcpGuideOpen(true)}
              aria-label="Open MCP server guide"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <Terminal aria-hidden className="size-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>MCP</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 shadow-2xs transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {theme === "dark" ? (
                <Sun aria-hidden className="size-4" />
              ) : (
                <Moon aria-hidden className="size-4" />
              )}
            </button>
          </div>
        </header>

        <WorkloadCalculator
          workload={activeWorkload}
          isCustomWorkload={isCustomWorkload}
          onChange={(w) =>
            setUrlState({
              req: w.requestsPerMonth,
              in_tokens: w.inputTokens,
              out_tokens: w.outputTokens,
              cache: w.cacheHitRate,
            })
          }
          onReset={handleResetWorkload}
          onCacheHitValidityChange={setIsCacheHitValid}
        />

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchBar value={query} onChange={(q) => setUrlState({ query: q || undefined })} />
            <SortControl
              field={sortField}
              direction={sortDir}
              onChangeField={(f) => setUrlState({ sort: f })}
              onToggleDirection={() => setUrlState({ dir: sortDir === "asc" ? "desc" : "asc" })}
            />
          </div>

          <FilterPanel
            availableProviders={availableProviders}
            selectedProviders={selectedProviders}
            onToggleProvider={handleToggleProvider}
            requireVision={requireVision}
            onToggleVision={(v) => setUrlState({ vision: v ? true : undefined })}
            minContextTokens={minContext}
            onChangeMinContext={(c) => setUrlState({ ctx: c > 0 ? c : undefined })}
          />
        </div>

        <main>
          <div className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            <span>Canonical Model Arbitrage Groups</span>
            <span className="font-mono normal-case">
              {displayedModels.length} {displayedModels.length === 1 ? "host" : "hosts"} listed
            </span>
          </div>

          <ModelTable
            models={displayedModels}
            workload={showBills ? activeWorkload : undefined}
            onSelectBill={(bill, price) => setSelectedAudit({ bill, price })}
          />
        </main>

        {selectedAudit && (
          <FormulaAuditModal
            bill={selectedAudit.bill}
            price={selectedAudit.price}
            workload={activeWorkload}
            onClose={() => setSelectedAudit(null)}
          />
        )}

        {isMcpGuideOpen && <McpGuideModal onClose={() => setIsMcpGuideOpen(false)} />}
      </div>
    </div>
  );
}

export default App;
