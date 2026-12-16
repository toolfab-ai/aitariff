import type { Catalog } from "@llm-comparator/core";
import { fetchCatalog } from "@llm-comparator/core";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { createElement } from "react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useModelCatalog } from "../src/catalog/useModelCatalog.js";

vi.mock("@llm-comparator/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@llm-comparator/core")>();
  return { ...actual, fetchCatalog: vi.fn() };
});

const fetchCatalogMock = vi.mocked(fetchCatalog);

const catalogFixture: Catalog = {
  schemaVersion: 1,
  generatedAt: "2026-12-16T00:00:00.000Z",
  models: [
    {
      id: "gpt-4o",
      canonicalName: "gpt-4o",
      provider: "openai",
      inputPricePerMToken: 2.5,
      outputPricePerMToken: 10,
      cacheReadPricePerMToken: 1.25,
      contextLength: 128000,
      modalities: ["text", "vision"],
      supportsFunctionCalling: true,
      mode: "chat",
    },
  ],
};

function wrapperWithFreshCache({ children }: { children: ReactNode }) {
  return createElement(
    SWRConfig,
    { value: { provider: () => new Map(), dedupingInterval: 0 } },
    children,
  );
}

describe("useModelCatalog", () => {
  beforeEach(() => {
    fetchCatalogMock.mockReset();
  });

  it("starts loading and resolves catalog data on success", async () => {
    fetchCatalogMock.mockResolvedValue(catalogFixture);

    const { result } = renderHook(() => useModelCatalog(), { wrapper: wrapperWithFreshCache });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.catalog).toBeUndefined();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.catalog).toEqual(catalogFixture);
    expect(result.current.error).toBeUndefined();
    expect(fetchCatalogMock).toHaveBeenCalledTimes(1);
  });

  it("exposes the error when the fetch fails", async () => {
    fetchCatalogMock.mockRejectedValue(new Error("network down"));

    const { result } = renderHook(() => useModelCatalog(), { wrapper: wrapperWithFreshCache });

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));

    expect(result.current.error?.message).toBe("network down");
    expect(result.current.catalog).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });

  it("re-fetches when mutate is called", async () => {
    fetchCatalogMock.mockResolvedValue(catalogFixture);

    const { result } = renderHook(() => useModelCatalog(), { wrapper: wrapperWithFreshCache });
    await waitFor(() => expect(result.current.catalog).toEqual(catalogFixture));

    await act(async () => {
      await result.current.mutate();
    });

    expect(fetchCatalogMock).toHaveBeenCalledTimes(2);
  });
});
