import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "@llm-comparator/core";
import type React from "react";

export interface FormulaAuditModalProps {
  bill: WorkloadBillResult;
  price: ModelPrice;
  workload: WorkloadInput;
  onClose: () => void;
}

export function FormulaAuditModal({
  bill,
  price,
  workload,
  onClose,
}: FormulaAuditModalProps): React.JSX.Element {
  const req = workload.requestsPerMonth;
  const inTok = workload.inputTokens;
  const outTok = workload.outputTokens;
  const hit = workload.cacheHitRate;

  const uncachedTokens = Math.round(req * inTok * (1 - hit));
  const cachedTokens = Math.round(req * inTok * hit);
  const totalOutTokens = Math.round(req * outTok);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50"
    >
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100">Formula Breakdown</h3>
            <p className="text-xs text-gray-500">
              {price.provider} · {price.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg leading-none"
          >
            ×
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm font-mono">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">
              Uncached Input Cost
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-300">
              ({req.toLocaleString()} reqs × {inTok} in × {(1 - hit).toFixed(2)} uncached) ÷ 1M × $
              {price.inputPricePerMToken.toFixed(2)}
            </div>
            <div className="text-sm font-bold mt-1 text-gray-900 dark:text-gray-100">
              = ${bill.breakdown.uncachedInputCost.toFixed(4)} ({uncachedTokens.toLocaleString()}{" "}
              tokens)
            </div>
          </div>

          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">
              Cached Input Cost
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-300">
              ({req.toLocaleString()} reqs × {inTok} in × {hit.toFixed(2)} cache hit) ÷ 1M × $
              {price.cacheReadPricePerMToken.toFixed(2)}
            </div>
            <div className="text-sm font-bold mt-1 text-gray-900 dark:text-gray-100">
              = ${bill.breakdown.cachedInputCost.toFixed(4)} ({cachedTokens.toLocaleString()}{" "}
              tokens)
            </div>
          </div>

          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Output Cost</div>
            <div className="text-xs text-gray-600 dark:text-gray-300">
              ({req.toLocaleString()} reqs × {outTok} out) ÷ 1M × $
              {price.outputPricePerMToken.toFixed(2)}
            </div>
            <div className="text-sm font-bold mt-1 text-gray-900 dark:text-gray-100">
              = ${bill.breakdown.outputCost.toFixed(4)} ({totalOutTokens.toLocaleString()} tokens)
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex justify-between items-baseline">
            <span className="font-sans font-semibold text-gray-700 dark:text-gray-300">
              Total Monthly Estimate:
            </span>
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              ${bill.totalMonthlyCost.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="mt-5 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 hover:opacity-90"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
