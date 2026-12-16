import {
  arbitrageSpread,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@llm-comparator/core";
import { useState } from "react";
import { formatRate, formatUsd, ProviderBreakdownTable } from "./ProviderBreakdownTable.js";

export interface ArbitrageCardProps {
  canonicalName: string;
  hosts: ModelPrice[];
  workload: WorkloadInput;
  onSelectBill?: ((bill: WorkloadBillResult, price: ModelPrice) => void) | undefined;
}

export function ArbitrageCard({
  canonicalName,
  hosts,
  workload,
  onSelectBill,
}: ArbitrageCardProps) {
  const [expanded, setExpanded] = useState(false);
  const spread = arbitrageSpread(hosts, workload);

  return (
    <article className="arbitrage-card" data-canonical={canonicalName}>
      <header className="arbitrage-card-header">
        <div>
          <h3 className="canonical-name">{canonicalName}</h3>
          <p className="cheapest-summary">
            Cheapest: <strong>{spread.cheapestProvider}</strong> at{" "}
            {formatUsd(spread.minMonthlyCost)}/mo
          </p>
        </div>
        <div className="arbitrage-metrics">
          <span className="spread-badge" data-spread={spread.spreadPercentage}>
            {Math.round(spread.spreadPercentage)}% spread
          </span>
          <span className="host-count">
            {spread.hostCount} {spread.hostCount === 1 ? "host" : "hosts"}
          </span>
          <span className="price-range">
            {formatRate(spread.minMonthlyCost)} – {formatRate(spread.maxMonthlyCost)}
          </span>
          <button
            type="button"
            className="toggle-hosts"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Hide hosts" : "View hosts"}
          </button>
        </div>
      </header>

      {expanded && (
        <ProviderBreakdownTable hosts={hosts} workload={workload} onSelectBill={onSelectBill} />
      )}
    </article>
  );
}
