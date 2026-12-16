import {
  filterModels,
  type ModelPrice,
  searchModels,
  sortModels,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@llm-comparator/core";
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
import { useUrlState } from "./state/useUrlState.js";

const DEFAULT_WORKLOAD: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

export function App(): React.JSX.Element {
  const { catalog, isLoading, error } = useModelCatalog();
  const [urlState, setUrlState] = useUrlState();

  const [selectedAudit, setSelectedAudit] = useState<{
    bill: WorkloadBillResult;
    price: ModelPrice;
  } | null>(null);

  const query = urlState.query ?? "";
  const selectedProviders = urlState.providers ?? [];
  const requireVision = urlState.vision ?? false;
  const minContext = urlState.ctx ?? 0;
  const sortField: SortField = urlState.sort ?? "blended";
  const sortDir: SortDirection = urlState.dir ?? "asc";

  const workload: WorkloadInput = useMemo(
    () => ({
      requestsPerMonth: urlState.req ?? DEFAULT_WORKLOAD.requestsPerMonth,
      inputTokens: urlState.in ?? DEFAULT_WORKLOAD.inputTokens,
      outputTokens: urlState.out ?? DEFAULT_WORKLOAD.outputTokens,
      cacheHitRate: urlState.cache ?? DEFAULT_WORKLOAD.cacheHitRate,
    }),
    [urlState.req, urlState.in, urlState.out, urlState.cache],
  );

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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <span>⚡ AITariff</span>
              <span className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded-full">
                MVP
              </span>
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Zero-tracking client-side cross-host LLM arbitrage calculator
            </p>
          </div>

          <div className="text-xs text-gray-500 flex items-center gap-2">
            {isLoading && (
              <span className="inline-block animate-pulse text-blue-600">Updating catalog...</span>
            )}
            {error && (
              <span className="text-amber-600" title={error.message}>
                Offline mode (using cached data)
              </span>
            )}
          </div>
        </header>

        <WorkloadCalculator
          workload={workload}
          onChange={(w) =>
            setUrlState({
              req: w.requestsPerMonth,
              in: w.inputTokens,
              out: w.outputTokens,
              cache: w.cacheHitRate,
            })
          }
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
          <div className="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between items-center">
            <span>Canonical Model Arbitrage Groups</span>
            <span>
              {displayedModels.length} {displayedModels.length === 1 ? "host" : "hosts"} listed
            </span>
          </div>

          <ModelTable
            models={displayedModels}
            workload={workload}
            onSelectBill={(bill, price) => setSelectedAudit({ bill, price })}
          />
        </main>

        {selectedAudit && (
          <FormulaAuditModal
            bill={selectedAudit.bill}
            price={selectedAudit.price}
            workload={workload}
            onClose={() => setSelectedAudit(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
