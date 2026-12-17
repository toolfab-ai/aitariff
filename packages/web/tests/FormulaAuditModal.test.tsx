import type { ModelPrice, WorkloadBillResult, WorkloadInput } from "@aitariff/core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FormulaAuditModal } from "../src/components/modal/FormulaAuditModal.js";

const price: ModelPrice = {
  id: "test-host",
  canonicalName: "test-model",
  provider: "openai",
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
  modelId: "test-host",
  provider: "openai",
  breakdown: {
    uncachedInputCost: 36,
    cachedInputCost: 0.9,
    cacheWriteCost: 0,
    outputCost: 60,
    totalCost: 96.9,
  },
  totalMonthlyCost: 96.9,
};

const provenance = {
  snapshotTimestamp: "2026-12-16T08:30:00.000Z",
  commitHash: "9a2f3e8",
  vendorDocsUrl: "https://openai.com/pricing",
};

describe("FormulaAuditModal provenance", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the catalog snapshot fetch timestamp", () => {
    render(
      <FormulaAuditModal
        bill={bill}
        price={price}
        workload={workload}
        onClose={() => {}}
        {...provenance}
      />,
    );

    expect(screen.getByText("Snapshot Fetched:")).toBeDefined();
    expect(screen.getByText("Dec 16, 2026, 8:30 AM UTC")).toBeDefined();
    const time = document.querySelector("time");
    expect(time?.getAttribute("datetime")).toBe("2026-12-16T08:30:00.000Z");
  });

  it("renders the catalog data source commit hash", () => {
    render(
      <FormulaAuditModal
        bill={bill}
        price={price}
        workload={workload}
        onClose={() => {}}
        {...provenance}
      />,
    );

    expect(screen.getByText("Catalog Commit:")).toBeDefined();
    expect(screen.getByTestId("provenance-commit").textContent).toBe("9a2f3e8");
  });

  it("links to the vendor documentation in a new tab", () => {
    render(
      <FormulaAuditModal
        bill={bill}
        price={price}
        workload={workload}
        onClose={() => {}}
        {...provenance}
      />,
    );

    const link = screen.getByRole("link", { name: /Vendor Pricing & Docs/ });
    expect(link.getAttribute("href")).toBe("https://openai.com/pricing");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("omits provenance fields that are not supplied", () => {
    render(<FormulaAuditModal bill={bill} price={price} workload={workload} onClose={() => {}} />);

    expect(screen.getByText("Data Provenance")).toBeDefined();
    expect(screen.queryByText("Snapshot Fetched:")).toBeNull();
    expect(screen.queryByText("Catalog Commit:")).toBeNull();
    expect(screen.queryByRole("link", { name: /Vendor Pricing/ })).toBeNull();
  });

  it("calls onClose when the Close button is clicked", () => {
    const onClose = vi.fn();
    render(
      <FormulaAuditModal
        bill={bill}
        price={price}
        workload={workload}
        onClose={onClose}
        {...provenance}
      />,
    );

    const [footerClose] = screen.getAllByRole("button", { name: "Close" });
    if (!footerClose) throw new Error("Close button not found");
    fireEvent.click(footerClose);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape is pressed", () => {
    const onClose = vi.fn();
    render(
      <FormulaAuditModal
        bill={bill}
        price={price}
        workload={workload}
        onClose={onClose}
        {...provenance}
      />,
    );

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
