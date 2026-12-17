import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "@aitariff/core";
import type React from "react";
import { Button } from "../ui/button.js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog.js";

export interface FormulaAuditModalProps {
  bill: WorkloadBillResult;
  price: ModelPrice;
  workload: WorkloadInput;
  onClose: () => void;
  /** ISO timestamp of when the catalog snapshot was fetched. */
  snapshotTimestamp?: string | undefined;
  /** Commit hash or ref of the catalog data source. */
  commitHash?: string | undefined;
  /** Vendor pricing or documentation URL for the offering. */
  vendorDocsUrl?: string | undefined;
}

const SNAPSHOT_FORMATTER = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function formatSnapshotTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  return `${SNAPSHOT_FORMATTER.format(date)} UTC`;
}

const SECTION_CLASS =
  "rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/50";
const SECTION_LABEL_CLASS =
  "mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400";
const SECTION_FORMULA_CLASS = "text-xs leading-relaxed text-zinc-600 dark:text-zinc-400";
const SECTION_RESULT_CLASS =
  "mt-1 text-sm font-semibold text-zinc-900 tabular-nums dark:text-zinc-100";

export function FormulaAuditModal({
  bill,
  price,
  workload,
  onClose,
  snapshotTimestamp,
  commitHash,
  vendorDocsUrl,
}: FormulaAuditModalProps): React.JSX.Element {
  const req = workload.requestsPerMonth;
  const inTok = workload.inputTokens;
  const outTok = workload.outputTokens;
  const hit = workload.cacheHitRate;

  const uncachedTokens = Math.round(req * inTok * (1 - hit));
  const cachedTokens = Math.round(req * inTok * hit);
  const totalOutTokens = Math.round(req * outTok);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-lg gap-0">
        <DialogHeader className="pb-3">
          <DialogTitle id="formula-audit-title">Formula Breakdown</DialogTitle>
          <DialogDescription className="font-mono">
            {price.provider} · {price.id}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-3 font-mono text-sm">
          <div className={SECTION_CLASS}>
            <div className={SECTION_LABEL_CLASS}>Uncached Input Cost</div>
            <div className={SECTION_FORMULA_CLASS}>
              ({req.toLocaleString()} reqs × {inTok} in × {(1 - hit).toFixed(2)} uncached) ÷ 1M × $
              {price.inputPricePerMToken.toFixed(2)}
            </div>
            <div className={SECTION_RESULT_CLASS}>
              = ${bill.breakdown.uncachedInputCost.toFixed(4)} ({uncachedTokens.toLocaleString()}{" "}
              tokens)
            </div>
          </div>

          <div className={SECTION_CLASS}>
            <div className={SECTION_LABEL_CLASS}>Cached Input Cost</div>
            <div className={SECTION_FORMULA_CLASS}>
              ({req.toLocaleString()} reqs × {inTok} in × {hit.toFixed(2)} cache hit) ÷ 1M × $
              {price.cacheReadPricePerMToken.toFixed(2)}
            </div>
            <div className={SECTION_RESULT_CLASS}>
              = ${bill.breakdown.cachedInputCost.toFixed(4)} ({cachedTokens.toLocaleString()}{" "}
              tokens)
            </div>
          </div>

          <div className={SECTION_CLASS}>
            <div className={SECTION_LABEL_CLASS}>Output Cost</div>
            <div className={SECTION_FORMULA_CLASS}>
              ({req.toLocaleString()} reqs × {outTok} out) ÷ 1M × $
              {price.outputPricePerMToken.toFixed(2)}
            </div>
            <div className={SECTION_RESULT_CLASS}>
              = ${bill.breakdown.outputCost.toFixed(4)} ({totalOutTokens.toLocaleString()} tokens)
            </div>
          </div>

          <div className="flex items-baseline justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <span className="font-sans font-medium text-zinc-600 dark:text-zinc-400">
              Total Monthly Estimate
            </span>
            <span className="text-lg font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              ${bill.totalMonthlyCost.toFixed(2)}
            </span>
          </div>

          <div className={SECTION_CLASS}>
            <div className={SECTION_LABEL_CLASS}>Data Provenance</div>
            <dl className="space-y-1 font-sans text-xs text-zinc-600 dark:text-zinc-400">
              {snapshotTimestamp !== undefined && (
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-medium">Snapshot Fetched:</dt>
                  <dd className="font-mono" data-testid="provenance-snapshot">
                    <time dateTime={snapshotTimestamp}>
                      {formatSnapshotTimestamp(snapshotTimestamp)}
                    </time>
                  </dd>
                </div>
              )}
              {commitHash !== undefined && (
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-medium">Catalog Commit:</dt>
                  <dd className="font-mono break-all" data-testid="provenance-commit">
                    {commitHash}
                  </dd>
                </div>
              )}
              {vendorDocsUrl !== undefined && (
                <div className="flex flex-wrap gap-x-2">
                  <dt className="sr-only">Vendor documentation</dt>
                  <dd>
                    <a
                      href={vendorDocsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Vendor Pricing & Docs ↗
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <DialogFooter className="mt-5">
          <Button type="button" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
