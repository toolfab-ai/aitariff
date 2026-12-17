import {
  blendedPrice,
  computeMonthlyBill,
  type ModelPrice,
  type WorkloadBillResult,
  type WorkloadInput,
} from "@aitariff/core";
import { useMemo } from "react";
import { Button } from "../ui/button.js";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table.js";

export interface ProviderBreakdownTableProps {
  hosts: ModelPrice[];
  workload?: WorkloadInput | undefined;
  onSelectBill?: ((bill: WorkloadBillResult, price: ModelPrice) => void) | undefined;
}

export interface ProviderBreakdownRow {
  price: ModelPrice;
  bill?: WorkloadBillResult;
  blended: number;
}

const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const RATE_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

export function formatUsd(value: number): string {
  return USD_FORMATTER.format(value);
}

export function formatRate(value: number): string {
  return RATE_FORMATTER.format(value);
}

export function formatContext(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1000) return `${Math.round(tokens / 1000)}k`;
  return String(tokens);
}

export function buildBreakdownRows(
  hosts: ModelPrice[],
  workload?: WorkloadInput,
): ProviderBreakdownRow[] {
  if (workload) {
    return hosts
      .map((price) => ({
        price,
        bill: computeMonthlyBill(price, workload),
        blended: blendedPrice(price),
      }))
      .sort(
        (a, b) =>
          (a.bill?.totalMonthlyCost ?? 0) - (b.bill?.totalMonthlyCost ?? 0) ||
          a.price.id.localeCompare(b.price.id),
      );
  }

  return hosts
    .map((price) => ({
      price,
      blended: blendedPrice(price),
    }))
    .sort((a, b) => a.blended - b.blended || a.price.id.localeCompare(b.price.id));
}

export function ProviderBreakdownTable({
  hosts,
  workload,
  onSelectBill,
}: ProviderBreakdownTableProps) {
  const rows = useMemo(() => buildBreakdownRows(hosts, workload), [hosts, workload]);

  return (
    <Table className="mt-4 rounded-lg border border-zinc-200/80 font-mono dark:border-zinc-800/80">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead scope="col" className="font-sans">
            Model
          </TableHead>
          <TableHead scope="col" className="font-sans">
            Provider
          </TableHead>
          <TableHead scope="col">Input / 1M</TableHead>
          <TableHead scope="col">Output / 1M</TableHead>
          <TableHead scope="col">Cache Read / 1M</TableHead>
          <TableHead scope="col">Context</TableHead>
          <TableHead scope="col" className="text-right">
            {workload ? "Monthly Bill" : "Blended Rate (3:1)"}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="font-mono text-zinc-700 dark:text-zinc-300">
        {rows.map((row) => (
          <TableRow key={row.price.id}>
            <TableCell className="font-sans text-zinc-900 dark:text-zinc-100">
              <div className="break-all font-mono font-medium" title={row.price.id}>
                {row.price.id}
              </div>
            </TableCell>
            <TableCell className="font-sans text-zinc-500 dark:text-zinc-400">
              {row.price.provider}
            </TableCell>
            <TableCell>{formatRate(row.price.inputPricePerMToken)}</TableCell>
            <TableCell>{formatRate(row.price.outputPricePerMToken)}</TableCell>
            <TableCell>{formatRate(row.price.cacheReadPricePerMToken)}</TableCell>
            <TableCell>{formatContext(row.price.contextLength)}</TableCell>
            <TableCell className="text-right font-semibold text-zinc-900 dark:text-zinc-100">
              {workload && row.bill ? (
                onSelectBill ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => row.bill && onSelectBill(row.bill, row.price)}
                    className="h-auto cursor-pointer rounded px-1 font-semibold text-zinc-900 underline decoration-zinc-400 underline-offset-4 hover:text-blue-600 hover:decoration-blue-500 dark:text-zinc-100 dark:hover:text-blue-400"
                    title="Inspect formula breakdown"
                  >
                    {formatUsd(row.bill.totalMonthlyCost)}
                  </Button>
                ) : (
                  formatUsd(row.bill.totalMonthlyCost)
                )
              ) : (
                <span>{formatRate(row.blended)} / 1M</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
