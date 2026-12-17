import type { Catalog, ModelPrice, WorkloadInput } from "@aitariff/core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App.js";
import { WorkloadCalculator } from "../src/components/calculator/WorkloadCalculator.js";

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

const baseWorkload: WorkloadInput = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0.2,
};

describe("WorkloadCalculator", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    catalogState.catalog = {
      schemaVersion: 1,
      models: [price],
    } as unknown as Catalog;
  });

  it("parses shorthand token input such as 2.5K into 2500 tokens", () => {
    const onChange = vi.fn();
    render(
      <WorkloadCalculator
        workload={baseWorkload}
        isCustomWorkload={false}
        onChange={onChange}
        onReset={() => {}}
      />,
    );

    fireEvent.change(screen.getByLabelText("Input tokens (e.g. 2.5K, 1M)"), {
      target: { value: "2.5K" },
    });

    expect(onChange).toHaveBeenLastCalledWith({ ...baseWorkload, inputTokens: 2500 });
  });

  it("shows a validation message and does not update for cache ratio 1.5", () => {
    const onChange = vi.fn();
    render(
      <WorkloadCalculator
        workload={baseWorkload}
        isCustomWorkload={false}
        onChange={onChange}
        onReset={() => {}}
      />,
    );

    fireEvent.change(screen.getByLabelText("Cache Hit Ratio (0–0.95)"), {
      target: { value: "1.5" },
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Cache hit ratio must be between 0 and 0.95",
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it("displays no monthly bill while the cache ratio is invalid", () => {
    window.history.replaceState(null, "", "/?cache=0.3");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /View hosts/i }));
    expect(screen.getByText("Monthly Bill", { selector: "th" })).toBeDefined();
    expect(screen.getByTitle("Inspect formula breakdown")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Cache Hit Ratio (0–0.95)"), {
      target: { value: "1.5" },
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Cache hit ratio must be between 0 and 0.95",
    );
    expect(screen.queryByTitle("Inspect formula breakdown")).toBeNull();
    expect(screen.queryByText("Monthly Bill", { selector: "th" })).toBeNull();
  });
});
