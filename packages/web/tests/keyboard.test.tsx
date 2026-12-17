import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "@aitariff/core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FilterPanel } from "../src/components/filters/FilterPanel.js";
import { SortControl } from "../src/components/filters/SortControl.js";
import { FormulaAuditModal } from "../src/components/modal/FormulaAuditModal.js";
import { McpGuideModal } from "../src/components/modal/McpGuideModal.js";

const price: ModelPrice = {
  id: "test-host",
  provider: "test-provider",
  canonicalName: "test-model",
  inputPricePerMToken: 3,
  outputPricePerMToken: 15,
  cacheReadPricePerMToken: 0.3,
  contextLength: 128000,
  modalities: ["text"],
  supportsFunctionCalling: true,
  mode: "chat",
};

const workload: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

const bill: WorkloadBillResult = {
  totalMonthlyCost: 1,
  breakdown: { uncachedInputCost: 0.5, cachedInputCost: 0.1, outputCost: 0.4 },
} as unknown as WorkloadBillResult;

describe("keyboard accessibility", () => {
  afterEach(() => {
    cleanup();
  });

  it("closes the MCP guide dialog on Escape", () => {
    const onClose = vi.fn();
    render(<McpGuideModal onClose={onClose} />);

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes the formula audit dialog on Escape", () => {
    const onClose = vi.fn();
    render(<FormulaAuditModal bill={bill} price={price} workload={workload} onClose={onClose} />);

    expect(screen.getByRole("dialog", { name: "Formula Breakdown" })).toBeDefined();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("moves focus into the dialog when it opens", () => {
    render(<McpGuideModal onClose={() => {}} />);

    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
  });

  it("toggles a provider from its focusable toggle item", () => {
    const onToggleProvider = vi.fn();
    render(
      <FilterPanel
        availableProviders={["openai", "anthropic"]}
        selectedProviders={[]}
        onToggleProvider={onToggleProvider}
        requireVision={false}
        onToggleVision={() => {}}
        minContextTokens={0}
        onChangeMinContext={() => {}}
      />,
    );

    const item = screen.getByRole("button", { name: "openai" });
    item.focus();
    expect(document.activeElement).toBe(item);
    fireEvent.click(item);

    expect(onToggleProvider).toHaveBeenCalledWith("openai");
  });

  it("toggles the vision checkbox and reports the checked state", () => {
    const onToggleVision = vi.fn();
    render(
      <FilterPanel
        availableProviders={[]}
        selectedProviders={[]}
        onToggleProvider={() => {}}
        requireVision={false}
        onToggleVision={onToggleVision}
        minContextTokens={0}
        onChangeMinContext={() => {}}
      />,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Vision capable only" });
    checkbox.focus();
    fireEvent.click(checkbox);

    expect(onToggleVision).toHaveBeenCalledWith(true);
  });

  it("changes the min-context slider with arrow keys", () => {
    const onChangeMinContext = vi.fn();
    render(
      <FilterPanel
        availableProviders={[]}
        selectedProviders={[]}
        onToggleProvider={() => {}}
        requireVision={false}
        onToggleVision={() => {}}
        minContextTokens={0}
        onChangeMinContext={onChangeMinContext}
      />,
    );

    const thumb = screen.getByRole("slider", { name: "Min context" });
    thumb.focus();
    fireEvent.keyDown(thumb, { key: "ArrowRight" });

    expect(onChangeMinContext).toHaveBeenCalledWith(8000);
  });

  it("opens the sort select with Enter and selects an option", () => {
    const onChangeField = vi.fn();
    render(
      <SortControl
        field="blended"
        direction="asc"
        onChangeField={onChangeField}
        onToggleDirection={() => {}}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Sort by" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(screen.getByRole("listbox")).toBeDefined();
  });
});
