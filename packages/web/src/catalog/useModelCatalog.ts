import { type Catalog, fetchCatalog } from "@llm-comparator/core";
import useSWR from "swr";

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
  const { data, error, isLoading, mutate } = useSWR<Catalog, Error>(
    CATALOG_SWR_KEY,
    () => fetchCatalog(),
    { revalidateOnFocus: options.revalidateOnFocus ?? true },
  );

  return { catalog: data, isLoading, error, mutate };
}
