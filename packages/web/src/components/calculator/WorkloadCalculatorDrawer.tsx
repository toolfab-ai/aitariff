import { type ModelPrice, rankByMonthlyBill, type WorkloadInput } from "@aitariff/core";
import { Calculator } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { Button } from "../ui/button.js";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet.js";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table.js";
import { WorkloadCalculator } from "./WorkloadCalculator.js";

export interface WorkloadCalculatorDrawerProps {
  models: ModelPrice[];
  workload: WorkloadInput;
  isCustomWorkload: boolean;
  onChange: (updated: WorkloadInput) => void;
  onReset: () => void;
}

const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatUsd(value: number): string {
  return USD_FORMATTER.format(value);
}

export function WorkloadCalculatorDrawer({
  models,
  workload,
  isCustomWorkload,
  onChange,
  onReset,
}: WorkloadCalculatorDrawerProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [isCacheHitValid, setIsCacheHitValid] = useState(true);

  const bills = useMemo(
    () => (isCacheHitValid ? rankByMonthlyBill(models, workload) : []),
    [models, workload, isCacheHitValid],
  );

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="font-medium">
          <Calculator aria-hidden className="size-3.5" />
          <span>Workload Calculator</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full max-w-2xl overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Workload Calculator</SheetTitle>
          <SheetDescription>
            Estimated monthly cost of every offering for your workload, cheapest first.
          </SheetDescription>
        </SheetHeader>

        <WorkloadCalculator
          idPrefix="drawer-"
          workload={workload}
          isCustomWorkload={isCustomWorkload}
          onChange={onChange}
          onReset={onReset}
          onCacheHitValidityChange={setIsCacheHitValid}
        />

        {!isCacheHitValid ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Fix the cache hit ratio to see monthly costs.
          </p>
        ) : models.length === 0 ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">No offerings in the catalog.</p>
        ) : (
          <div>
            <div className="mb-2 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              Monthly Cost by Offering ({bills.length})
            </div>
            <Table className="rounded-lg border border-zinc-200/80 font-mono dark:border-zinc-800/80">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead scope="col" className="font-sans">
                    Offering
                  </TableHead>
                  <TableHead scope="col" className="font-sans">
                    Provider
                  </TableHead>
                  <TableHead scope="col" className="text-right">
                    Monthly Cost
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="font-mono text-zinc-700 dark:text-zinc-300">
                {bills.map((bill, index) => (
                  <TableRow key={`${bill.provider}:${bill.modelId}:${index}`}>
                    <TableCell className="break-all font-medium text-zinc-900 dark:text-zinc-100">
                      {bill.modelId}
                    </TableCell>
                    <TableCell className="font-sans text-zinc-500 dark:text-zinc-400">
                      {bill.provider}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatUsd(bill.totalMonthlyCost)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
              Monthly cost = uncached input + cached input at the cache read rate + output, each
              priced per 1M tokens.
            </p>
          </div>
        )}

        <SheetClose asChild>
          <Button type="button" variant="outline" className="self-end">
            Done
          </Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}
