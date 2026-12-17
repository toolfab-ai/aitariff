import type { Catalog, ModelPrice, WorkloadInput } from "@aitariff/core";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App.js";
import { WorkloadCalculatorDrawer } from "../src/components/calculator/WorkloadCalculatorDrawer.js";

const { catalogState } = vi.hoisted(() => ({
  catalogState: { catalog: undefined as Catalog | undefined },
}));

vi.mock("../src/catalog/useModelCatalog.js", () => ({
  useModelCatalog: () => ({
    catalog: catalogState.catalog,
    isLoading: false,
    error: undefined,
    mutate: async () => catalogState.catalog,
  }),
}));

const cheapHost: ModelPrice = {
  id: "cheap-host",
  canonicalName: "test-model",
  provider: "alpha",
  inputPricePerMToken: 1,
  outputPricePerMToken: 2,
  cacheReadPricePerMToken: 0.1,
  contextLength: 128000,
  modalities: ["text"],
  supportsFunctionCalling: true,
  mode: "chat",
};

const priceHost: ModelPrice = {
  ...cheapHost,
  id: "pricey-host",
  provider: "beta",
  inputPricePerMToken: 3,
  outputPricePerMToken: 15,
  cacheReadPricePerMToken: 0.3,
};

const baseWorkload: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

function openDrawer(): void {
  fireEvent.click(screen.getByRole("button", { name: "Workload Calculator" }));
}

describe("WorkloadCalculatorDrawer", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    catalogState.catalog = {
      schemaVersion: 1,
      generatedAt: "2026-12-16T00:00:00.000Z",
      models: [priceHost, cheapHost],
    } as unknown as Catalog;
  });

  afterEach(() => {
    cleanup();
  });

  it("opens when the trigger button is clicked", () => {
    render(
      <WorkloadCalculatorDrawer
        models={[cheapHost]}
        workload={baseWorkload}
        isCustomWorkload={false}
        onChange={() => {}}
        onReset={() => {}}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();

    openDrawer();

    expect(screen.getByRole("dialog", { name: "Workload Calculator" })).toBeDefined();
  });

  it("closes when the close button is pressed", () => {
    render(
      <WorkloadCalculatorDrawer
        models={[cheapHost]}
        workload={baseWorkload}
        isCustomWorkload={false}
        onChange={() => {}}
        onReset={() => {}}
      />,
    );
    openDrawer();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes when Escape is pressed", () => {
    render(
      <WorkloadCalculatorDrawer
        models={[cheapHost]}
        workload={baseWorkload}
        isCustomWorkload={false}
        onChange={() => {}}
        onReset={() => {}}
      />,
    );
    openDrawer();

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("populates workload inputs when an architectural preset is clicked", () => {
    const onChange = vi.fn();
    render(
      <WorkloadCalculatorDrawer
        models={[cheapHost]}
        workload={baseWorkload}
        isCustomWorkload={false}
        onChange={onChange}
        onReset={() => {}}
      />,
    );
    openDrawer();

    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "RAG / Agent" }),
    );

    expect(onChange).toHaveBeenLastCalledWith({
      requestsPerMonth: 50_000,
      inputTokens: 6000,
      outputTokens: 800,
      cacheHitRate: 0.75,
    });
  });

  it("lists monthly costs for every offering computed with the cache-aware formula, cheapest first", () => {
    render(
      <WorkloadCalculatorDrawer
        models={[priceHost, cheapHost]}
        workload={baseWorkload}
        isCustomWorkload
        onChange={() => {}}
        onReset={() => {}}
      />,
    );
    openDrawer();

    const dialog = screen.getByRole("dialog");
    const rows = within(dialog).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]?.textContent).toContain("cheap-host");
    expect(rows[0]?.textContent).toContain("$");
    expect(rows[1]?.textContent).toContain("pricey-host");

    // cheap-host: 10k × (1500 × 0.8 × $1 + 1500 × 0.2 × $0.10 + 400 × $2) / 1M
    //           = 10k × (1.2 + 0.03 + 0.8) / 1M = $20.30
    expect(rows[0]?.textContent).toContain("$20.30");
    // pricey-host: 10k × (1500 × 0.8 × $3 + 1500 × 0.2 × $0.30 + 400 × $15) / 1M
    //            = 10k × (3.6 + 0.09 + 6.0) / 1M = $96.90
    expect(rows[1]?.textContent).toContain("$96.90");
  });
});

describe("App workload calculator drawer", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    cleanup();
  });

  it("opens from the main view", () => {
    render(<App />);

    openDrawer();

    expect(screen.getByRole("dialog", { name: "Workload Calculator" })).toBeDefined();
  });
});
