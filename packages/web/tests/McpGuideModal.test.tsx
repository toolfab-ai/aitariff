import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { McpGuideModal } from "../src/components/modal/McpGuideModal.js";

describe("McpGuideModal", () => {
  let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

  beforeEach(() => {
    writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("renders the dialog, tool overview, and code snippets", () => {
    render(<McpGuideModal onClose={() => {}} />);

    expect(screen.getByRole("dialog", { name: /MCP Server Guide/i })).toBeDefined();
    expect(screen.getByText("compare_models")).toBeDefined();
    expect(screen.getByText("calculate_workload")).toBeDefined();
    expect(screen.getByText("Claude Desktop")).toBeDefined();
    expect(screen.getByText("OpenCode")).toBeDefined();
    expect(screen.getAllByText(/"mcpServers"/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/@toolfab-ai\/aitariff-mcp/).length).toBeGreaterThan(0);
  });

  it("calls onClose when the Close button is clicked", () => {
    const onClose = vi.fn();
    render(<McpGuideModal onClose={onClose} />);

    const [headerClose] = screen.getAllByRole("button", { name: "Close" });
    if (!headerClose) throw new Error("Close button not found");
    fireEvent.click(headerClose);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape is pressed", () => {
    const onClose = vi.fn();
    render(<McpGuideModal onClose={onClose} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when the backdrop is clicked", () => {
    const onClose = vi.fn();
    render(<McpGuideModal onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss MCP guide" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not call onClose when clicking inside the panel", () => {
    const onClose = vi.fn();
    render(<McpGuideModal onClose={onClose} />);

    fireEvent.click(screen.getByText("Available tools"));

    expect(onClose).not.toHaveBeenCalled();
  });

  it("copies the configuration to the clipboard and shows temporary feedback", async () => {
    render(<McpGuideModal onClose={() => {}} />);

    const [firstCopy] = screen.getAllByRole("button", { name: "Copy configuration" });
    if (!firstCopy) throw new Error("Copy button not found");
    fireEvent.click(firstCopy);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('"mcpServers"'));
    });
    expect(await screen.findByText("Copied!")).toBeDefined();
  });

  it("reverts the copied feedback after two seconds", async () => {
    vi.useFakeTimers();
    render(<McpGuideModal onClose={() => {}} />);

    const [firstCopy] = screen.getAllByRole("button", { name: "Copy configuration" });
    if (!firstCopy) throw new Error("Copy button not found");
    await act(async () => {
      fireEvent.click(firstCopy);
    });
    expect(screen.getByText("Copied!")).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText("Copied!")).toBeNull();
  });
});
