import type { ModelPrice } from "../types.js";

export type FilterType = "multi" | "boolean" | "range" | "select";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterDefinition<TValue = unknown> {
  id: string;
  label: string;
  category: string;
  urlParam: string;
  type: FilterType;
  defaultValue?: TValue;
  options?: FilterOption[];
  min?: number;
  max?: number;
  step?: number;
  /** Returns true when the model passes. Only called while the filter is active. */
  predicate: (model: ModelPrice, value: TValue) => boolean;
}

/** Active filter values keyed by filter id. Missing or inactive entries are ignored. */
export type ActiveFilterValues = Record<string, unknown>;

type AnyFilterDefinition = FilterDefinition<unknown>;

export class FilterRegistry {
  private readonly definitions = new Map<string, AnyFilterDefinition>();

  register<TValue>(definition: FilterDefinition<TValue>): void {
    if (this.definitions.has(definition.id)) {
      throw new Error(`Filter "${definition.id}" is already registered`);
    }
    this.definitions.set(definition.id, definition as unknown as AnyFilterDefinition);
  }

  get(id: string): AnyFilterDefinition | undefined {
    return this.definitions.get(id);
  }

  has(id: string): boolean {
    return this.definitions.has(id);
  }

  list(): AnyFilterDefinition[] {
    return [...this.definitions.values()];
  }
}

/** Whether a value constrains results. Inactive values are skipped by `applyRegistryFilters`. */
export function isFilterActive(definition: AnyFilterDefinition, value: unknown): boolean {
  switch (definition.type) {
    case "multi":
      return Array.isArray(value) && value.length > 0;
    case "boolean":
      return value === true;
    case "range":
      return typeof value === "number" && Number.isFinite(value) && value > (definition.min ?? 0);
    case "select":
      return typeof value === "string" && value.length > 0;
  }
}

/**
 * Keeps models that pass every active filter (AND). Multi-value filters apply OR
 * within their own predicate, e.g. a provider predicate matches any listed provider.
 */
export function applyRegistryFilters(
  models: ModelPrice[],
  activeFilters: ActiveFilterValues,
  registry: FilterRegistry,
): ModelPrice[] {
  const active = registry
    .list()
    .filter((definition) => isFilterActive(definition, activeFilters[definition.id]))
    .map((definition) => ({ definition, value: activeFilters[definition.id] }));
  if (active.length === 0) return models;
  return models.filter((model) =>
    active.every(({ definition, value }) => definition.predicate(model, value)),
  );
}

export interface DefaultFilterOptions {
  providers?: string[];
}

export function createDefaultFilterRegistry(options: DefaultFilterOptions = {}): FilterRegistry {
  const registry = new FilterRegistry();

  registry.register<string[]>({
    id: "provider",
    label: "Providers",
    category: "provider",
    urlParam: "providers",
    type: "multi",
    defaultValue: [],
    options: (options.providers ?? []).map((provider) => ({ label: provider, value: provider })),
    predicate: (model, value) => value.includes(model.provider),
  });

  registry.register<boolean>({
    id: "vision",
    label: "Vision capable only",
    category: "modality",
    urlParam: "vision",
    type: "boolean",
    defaultValue: false,
    predicate: (model) => model.modalities.includes("vision"),
  });

  registry.register<number>({
    id: "context",
    label: "Min context",
    category: "capability",
    urlParam: "ctx",
    type: "range",
    defaultValue: 0,
    min: 0,
    max: 200000,
    step: 8000,
    predicate: (model, value) => model.contextLength >= value,
  });

  return registry;
}
