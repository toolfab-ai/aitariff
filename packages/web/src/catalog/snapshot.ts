import { CATALOG_SCHEMA_VERSION, type Catalog } from "@llm-comparator/core";

export const CATALOG_SNAPSHOT_KEY = "aitariff:catalog:snapshot";

export interface CatalogSnapshot {
  schemaVersion: number;
  savedAt: string;
  catalog: Catalog;
}

export function saveCatalogSnapshot(catalog: Catalog): void {
  const snapshot: CatalogSnapshot = {
    schemaVersion: CATALOG_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    catalog,
  };
  try {
    localStorage.setItem(CATALOG_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch (error) {
    console.warn("Failed to persist catalog snapshot", error);
  }
}

export function loadCatalogSnapshot(): Catalog | null {
  try {
    const raw = localStorage.getItem(CATALOG_SNAPSHOT_KEY);
    if (raw === null) return null;

    const snapshot: unknown = JSON.parse(raw);
    if (!isCatalogSnapshot(snapshot)) return null;
    if (snapshot.schemaVersion !== CATALOG_SCHEMA_VERSION) return null;

    return snapshot.catalog;
  } catch (error) {
    console.warn("Failed to read catalog snapshot", error);
    return null;
  }
}

function isCatalogSnapshot(value: unknown): value is CatalogSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<CatalogSnapshot>;
  return (
    typeof candidate.schemaVersion === "number" &&
    typeof candidate.catalog === "object" &&
    candidate.catalog !== null
  );
}
