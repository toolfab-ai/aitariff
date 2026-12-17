import type { ModelPrice } from "@aitariff/core";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App.js";
import { ComparisonTable } from "../src/components/arbitrage/ComparisonTable.js";

const catalogState = vi.hoisted(() => ({ models: [] as ModelPrice[] }));

vi.mock("../src/catalog/useModelCatalog.js", () => ({
  useModelCatalog: () => ({
    catalog: { schemaVersion: 1, generatedAt: "", models: catalogState.models },
    isLoading: false,
    error: undefined,
    mutate: vi.fn(),
  }),
}));

const makeModel = (overrides: Partial<ModelPrice> & Pick<ModelPrice, "id">): ModelPrice => ({
  provider: "test-provider",
  canonicalName: "test-model",
  inputPricePerMToken: 1,
  outputPricePerMToken: 2,
  cacheReadPricePerMToken: 0.1,
  contextLength: 128000,
  modalities: ["text"],
  supportsFunctionCalling: true,
  mode: "chat",
  ...overrides,
});

const models: ModelPrice[] = [
  makeModel({
    id: "host-mid",
    canonicalName: "model-mid",
    provider: "p-mid",
    inputPricePerMToken: 2,
    outputPricePerMToken: 2,
  }),
  makeModel({
    id: "host-cheap-input",
    canonicalName: "model-a",
    provider: "p-a",
    inputPricePerMToken: 0.5,
    outputPricePerMToken: 10,
  }),
  makeModel({
    id: "host-cheap-output",
    canonicalName: "model-b",
    provider: "p-b",
    inputPricePerMToken: 8,
    outputPricePerMToken: 0.5,
  }),
];

function bodyRowIds(): string[] {
  const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
  return rows.map((row) => within(row).getAllByRole("cell")[0]?.textContent ?? "");
}

describe("ComparisonTable", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders every offering as its own flat row", () => {
    render(
      <ComparisonTable
        models={[
          ...models,
          makeModel({ id: "host-dup", canonicalName: "model-mid", provider: "p-z" }),
        ]}
        sortField="blended"
        sortDirection="asc"
        onSort={vi.fn()}
      />,
    );

    const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(4);
    expect(screen.getAllByText("model-mid")).toHaveLength(2);
  });

  it("does not show a Monthly Bill column without a workload", () => {
    render(
      <ComparisonTable models={models} sortField="blended" sortDirection="asc" onSort={vi.fn()} />,
    );

    expect(screen.queryByText("Monthly Bill")).toBeNull();
  });

  it("shows a Monthly Bill column with a workload", () => {
    render(
      <ComparisonTable
        models={models}
        sortField="blended"
        sortDirection="asc"
        onSort={vi.fn()}
        workload={{
          requestsPerMonth: 10_000,
          inputTokens: 1500,
          outputTokens: 400,
          cacheHitRate: 0,
        }}
      />,
    );

    expect(screen.getByText("Monthly Bill")).toBeDefined();
  });

  it("orders rows by the active sort field, ascending", () => {
    const { rerender } = render(
      <ComparisonTable models={models} sortField="input" sortDirection="asc" onSort={vi.fn()} />,
    );
    expect(bodyRowIds()).toEqual(["host-cheap-input", "host-mid", "host-cheap-output"]);

    rerender(
      <ComparisonTable models={models} sortField="output" sortDirection="asc" onSort={vi.fn()} />,
    );
    expect(bodyRowIds()).toEqual(["host-cheap-output", "host-mid", "host-cheap-input"]);

    rerender(
      <ComparisonTable models={models} sortField="blended" sortDirection="asc" onSort={vi.fn()} />,
    );
    expect(bodyRowIds()).toEqual(["host-mid", "host-cheap-input", "host-cheap-output"]);
  });

  it("reverses row order for descending sort", () => {
    render(
      <ComparisonTable models={models} sortField="input" sortDirection="desc" onSort={vi.fn()} />,
    );

    expect(bodyRowIds()).toEqual(["host-cheap-output", "host-mid", "host-cheap-input"]);
  });

  it("requests a new field ascending when a different column header is clicked", () => {
    const onSort = vi.fn();
    render(
      <ComparisonTable models={models} sortField="blended" sortDirection="desc" onSort={onSort} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Input Price/ }));

    expect(onSort).toHaveBeenCalledWith("input", "asc");
  });

  it("toggles direction when the active column header is clicked again", () => {
    const onSort = vi.fn();
    render(
      <ComparisonTable models={models} sortField="input" sortDirection="asc" onSort={onSort} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Input Price/ }));

    expect(onSort).toHaveBeenCalledWith("input", "desc");
  });

  it("marks the active sort column with aria-sort", () => {
    render(
      <ComparisonTable models={models} sortField="output" sortDirection="desc" onSort={vi.fn()} />,
    );

    const outputHeader = screen.getByRole("columnheader", { name: /Output Price/ });
    expect(outputHeader.getAttribute("aria-sort")).toBe("descending");
    const inputHeader = screen.getByRole("columnheader", { name: /Input Price/ });
    expect(inputHeader.getAttribute("aria-sort")).toBe("none");
  });

  it("shows the empty state when there are no models", () => {
    render(
      <ComparisonTable models={[]} sortField="blended" sortDirection="asc" onSort={vi.fn()} />,
    );

    expect(screen.getByText("No models match your criteria")).toBeDefined();
    expect(screen.queryByRole("table")).toBeNull();
  });
});

describe("App view toggle", () => {
  beforeEach(() => {
    catalogState.models = models;
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("switches to the flat table and persists view=table in the URL", () => {
    render(<App />);

    expect(screen.queryByRole("table")).toBeNull();

    fireEvent.click(screen.getByRole("radio", { name: "Table view" }));

    expect(screen.getByRole("table")).toBeDefined();
    expect(window.location.search).toContain("view=table");
  });

  it("returns to cards and removes the view parameter", () => {
    window.history.replaceState(null, "", "/?view=table");
    render(<App />);

    expect(screen.getByRole("table")).toBeDefined();

    fireEvent.click(screen.getByRole("radio", { name: "Cards view" }));

    expect(screen.queryByRole("table")).toBeNull();
    expect(window.location.search).not.toContain("view=");
  });

  it("copies the current results as Markdown and shows temporary feedback", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    window.history.replaceState(null, "", "/?view=table");
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Copy Markdown/ }));

    await waitFor(() => expect(screen.getByText("Copied!")).toBeDefined());
    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = writeText.mock.calls[0]?.[0] as string;
    expect(copied.split("\n")[0]).toBe(
      "| Model | Provider | Context | Input ($/1M) | Output ($/1M) | Blended ($/1M) |",
    );
    expect(copied).toContain("| model-mid | p-mid | 128000 | 2.0000 | 2.0000 | 2.0000 |");
    expect(copied).not.toContain("Monthly Cost");
  });

  it("exports CSV for the currently filtered models", () => {
    const createObjectURL = vi.fn().mockReturnValue("blob:csv");
    const revokeObjectURL = vi.fn();
    const clicked: string[] = [];
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    const originalClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    HTMLAnchorElement.prototype.click = function click(this: HTMLAnchorElement): void {
      clicked.push(this.download);
    };
    window.history.replaceState(null, "", "/?providers=p-a");

    try {
      render(<App />);
      fireEvent.click(screen.getByRole("button", { name: /Export CSV/ }));
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      HTMLAnchorElement.prototype.click = originalClick;
    }

    expect(clicked).toEqual(["aitariff-comparison.csv"]);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:csv");
  });
});
