import { CATALOG_SCHEMA_VERSION, type Catalog } from "@llm-comparator/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CATALOG_SNAPSHOT_KEY,
  loadCatalogSnapshot,
  saveCatalogSnapshot,
} from "../src/catalog/snapshot.js";

const catalogFixture: Catalog = {
  schemaVersion: CATALOG_SCHEMA_VERSION,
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
      modalities: ["text"],
      supportsFunctionCalling: true,
      mode: "chat",
    },
  ],
};

class MemoryStorage {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

describe("catalog snapshot", () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    vi.stubGlobal("localStorage", storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("round-trips a saved catalog", () => {
    saveCatalogSnapshot(catalogFixture);

    expect(loadCatalogSnapshot()).toEqual(catalogFixture);
  });

  it("stores a versioned envelope under the snapshot key", () => {
    saveCatalogSnapshot(catalogFixture);

    const stored = JSON.parse(storage.getItem(CATALOG_SNAPSHOT_KEY) ?? "null");
    expect(stored.schemaVersion).toBe(CATALOG_SCHEMA_VERSION);
    expect(typeof stored.savedAt).toBe("string");
    expect(stored.catalog).toEqual(catalogFixture);
  });

  it("returns null when no snapshot exists", () => {
    expect(loadCatalogSnapshot()).toBeNull();
  });

  it("drops a snapshot with an outdated schema version", () => {
    storage.setItem(
      CATALOG_SNAPSHOT_KEY,
      JSON.stringify({
        schemaVersion: CATALOG_SCHEMA_VERSION + 1,
        savedAt: "2026-01-01T00:00:00.000Z",
        catalog: catalogFixture,
      }),
    );

    expect(loadCatalogSnapshot()).toBeNull();
  });

  it("returns null for corrupt JSON", () => {
    storage.setItem(CATALOG_SNAPSHOT_KEY, "{not json");

    expect(loadCatalogSnapshot()).toBeNull();
  });

  it("returns null when the envelope is malformed", () => {
    storage.setItem(CATALOG_SNAPSHOT_KEY, JSON.stringify({ schemaVersion: "1" }));

    expect(loadCatalogSnapshot()).toBeNull();
  });

  it("catches quota exceeded errors without throwing", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(storage, "setItem").mockImplementation(() => {
      throw new DOMException("quota exceeded", "QuotaExceededError");
    });

    expect(() => saveCatalogSnapshot(catalogFixture)).not.toThrow();
    expect(console.warn).toHaveBeenCalled();
  });
});
