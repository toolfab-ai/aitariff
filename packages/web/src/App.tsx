import {
  applyRegistryFilters,
  createDefaultFilterRegistry,
  createDefaultSortRegistry,
  type FilterDefinition,
  getVendorDocsUrl,
  type ModelPrice,
  type SortKey,
  searchModels,
  sortModels,
  type UrlState,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@aitariff/core";
import {
  Check,
  ClipboardCopy,
  Download,
  LayoutGrid,
  Moon,
  RefreshCw,
  Sun,
  Table2,
  Terminal,
  Zap,
} from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useModelCatalog } from "./catalog/useModelCatalog.js";
import { ComparisonTable } from "./components/arbitrage/ComparisonTable.js";
import { ModelTable } from "./components/arbitrage/ModelTable.js";
import { WorkloadCalculator } from "./components/calculator/WorkloadCalculator.js";
import { WorkloadCalculatorDrawer } from "./components/calculator/WorkloadCalculatorDrawer.js";
import { FilterPanel } from "./components/filters/FilterPanel.js";
import { SearchBar } from "./components/filters/SearchBar.js";
import { SortControl, type SortDirection } from "./components/filters/SortControl.js";
import { FormulaAuditModal } from "./components/modal/FormulaAuditModal.js";
import { McpGuideModal } from "./components/modal/McpGuideModal.js";
import { Button } from "./components/ui/button.js";
import { ToggleGroup, ToggleGroupItem } from "./components/ui/toggle-group.js";
import { downloadCsv, exportToCsv, exportToMarkdown } from "./lib/export.js";
import { useUrlState } from "./state/useUrlState.js";
import { useTheme } from "./theme/useTheme.js";

const DEFAULT_WORKLOAD: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

/** URL state key that stores each filter's value, keyed by filter id. */
const URL_KEY_BY_FILTER_ID: Record<string, keyof UrlState> = {
  provider: "providers",
  vision: "vision",
  context: "ctx",
};

const SORT_REGISTRY = createDefaultSortRegistry();

const COPIED_FEEDBACK_MS = 2000;
const CSV_FILENAME = "aitariff-comparison.csv";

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
  const [isMarkdownCopied, setIsMarkdownCopied] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const query = urlState.query ?? "";
  const view = urlState.view ?? "cards";
  const sortField: SortKey = urlState.sort ?? "blended";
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
  const exportWorkload = showBills ? activeWorkload : undefined;

  const allModels = catalog?.models ?? [];

  const availableProviders = useMemo(() => {
    const set = new Set<string>();
    for (const m of allModels) {
      set.add(m.provider);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allModels]);

  const filterRegistry = useMemo(
    () => createDefaultFilterRegistry({ providers: availableProviders }),
    [availableProviders],
  );

  const activeFilterValues = useMemo(
    () => ({
      provider: urlState.providers,
      vision: urlState.vision,
      context: urlState.ctx,
    }),
    [urlState.providers, urlState.vision, urlState.ctx],
  );

  const displayedModels = useMemo(() => {
    let list = allModels;

    if (query.trim().length > 0) {
      list = searchModels(list, query);
    }

    list = applyRegistryFilters(list, activeFilterValues, filterRegistry);

    list = sortModels(list, sortField, sortDir);

    return list;
  }, [allModels, query, activeFilterValues, filterRegistry, sortField, sortDir]);

  const handleFilterChange = (definition: FilterDefinition<unknown>, value: unknown) => {
    const urlKey = URL_KEY_BY_FILTER_ID[definition.id];
    if (!urlKey) return;
    const isInactive =
      value === undefined ||
      value === false ||
      value === 0 ||
      (Array.isArray(value) && value.length === 0);
    setUrlState({ [urlKey]: isInactive ? undefined : value } as Partial<UrlState>);
  };

  const handleCopyMarkdown = async (): Promise<void> => {
    const markdown = exportToMarkdown(displayedModels, exportWorkload);
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      return;
    }
    setIsMarkdownCopied(true);
    if (copyTimeoutRef.current !== null) {
      clearTimeout(copyTimeoutRef.current);
    }
    copyTimeoutRef.current = setTimeout(() => {
      setIsMarkdownCopied(false);
      copyTimeoutRef.current = null;
    }, COPIED_FEEDBACK_MS);
  };

  const handleExportCsv = () => {
    downloadCsv(CSV_FILENAME, exportToCsv(displayedModels, exportWorkload));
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

        <div className="flex justify-end">
          <WorkloadCalculatorDrawer
            models={allModels}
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
          />
        </div>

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
              registry={SORT_REGISTRY}
              field={sortField}
              direction={sortDir}
              onChangeField={(f) => setUrlState({ sort: f as SortKey })}
              onToggleDirection={() => setUrlState({ dir: sortDir === "asc" ? "desc" : "asc" })}
            />
          </div>

          <FilterPanel
            registry={filterRegistry}
            values={activeFilterValues}
            onChange={handleFilterChange}
          />
        </div>

        <main className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ToggleGroup
              type="single"
              aria-label="Results view"
              value={view}
              onValueChange={(next) => {
                if (next === "cards" || next === "table") {
                  setUrlState({ view: next === "table" ? "table" : undefined });
                }
              }}
            >
              <ToggleGroupItem value="cards" aria-label="Cards view">
                <LayoutGrid aria-hidden className="size-3.5" />
                <span>Cards</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="table" aria-label="Table view">
                <Table2 aria-hidden className="size-3.5" />
                <span>Table</span>
              </ToggleGroupItem>
            </ToggleGroup>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyMarkdown()}
              >
                {isMarkdownCopied ? (
                  <Check aria-hidden className="size-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <ClipboardCopy aria-hidden className="size-3" />
                )}
                <span>{isMarkdownCopied ? "Copied!" : "Copy Markdown"}</span>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
                <Download aria-hidden className="size-3" />
                <span>Export CSV</span>
              </Button>
            </div>
          </div>

          <div className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            <span>
              {view === "table" ? "Flat Offering Comparison" : "Canonical Model Arbitrage Groups"}
            </span>
            <span className="font-mono normal-case">
              {displayedModels.length} {displayedModels.length === 1 ? "host" : "hosts"} listed
            </span>
          </div>

          {view === "table" ? (
            <ComparisonTable
              models={displayedModels}
              sortField={sortField}
              sortDirection={sortDir}
              onSort={(field, direction) => setUrlState({ sort: field, dir: direction })}
              workload={exportWorkload}
            />
          ) : (
            <ModelTable
              models={displayedModels}
              workload={exportWorkload}
              onSelectBill={(bill, price) => setSelectedAudit({ bill, price })}
            />
          )}
        </main>

        {selectedAudit && (
          <FormulaAuditModal
            bill={selectedAudit.bill}
            price={selectedAudit.price}
            workload={activeWorkload}
            onClose={() => setSelectedAudit(null)}
            snapshotTimestamp={catalog?.generatedAt}
            commitHash={catalog?.commitHash}
            vendorDocsUrl={getVendorDocsUrl(selectedAudit.price.provider)}
          />
        )}

        {isMcpGuideOpen && <McpGuideModal onClose={() => setIsMcpGuideOpen(false)} />}
      </div>
    </div>
  );
}

export default App;
