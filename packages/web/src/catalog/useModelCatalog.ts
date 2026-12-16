import { type Catalog, fetchCatalog } from "@llm-comparator/core";
import { useState } from "react";
import useSWR from "swr";
import { loadCatalogSnapshot, saveCatalogSnapshot } from "./snapshot.js";

export const CATALOG_SWR_KEY = "aitariff:catalog";

export interface UseModelCatalogOptions {
  revalidateOnFocus?: boolean;
}

export interface UseModelCatalogResult {
  catalog: Catalog | undefined;
  isLoading: boolean;
  error: Error | undefined;
  mutate: () => Promise<Catalog | undefined>;
}

export function useModelCatalog(options: UseModelCatalogOptions = {}): UseModelCatalogResult {
  const [snapshot] = useState(() => loadCatalogSnapshot());
  const { data, error, isLoading, mutate } = useSWR<Catalog, Error>(
    CATALOG_SWR_KEY,
    () => fetchCatalog(),
    {
      revalidateOnFocus: options.revalidateOnFocus ?? true,
      ...(snapshot ? { fallbackData: snapshot } : {}),
      onSuccess: (catalog) => saveCatalogSnapshot(catalog),
    },
  );

  return { catalog: data, isLoading, error, mutate };
}
