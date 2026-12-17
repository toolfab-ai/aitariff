import { blendedPrice } from "../ranking.js";
import type { ModelPrice } from "../types.js";

export type SortDirection = "asc" | "desc";

export interface SortDefinition {
  id: string;
  label: string;
  urlParam?: string;
  comparator: (a: ModelPrice, b: ModelPrice, direction: SortDirection) => number;
}

export class SortRegistry {
  private readonly definitions = new Map<string, SortDefinition>();

  register(definition: SortDefinition): void {
    if (this.definitions.has(definition.id)) {
      throw new Error(`Sort "${definition.id}" is already registered`);
    }
    this.definitions.set(definition.id, definition);
  }

  get(id: string): SortDefinition | undefined {
    return this.definitions.get(id);
  }

  has(id: string): boolean {
    return this.definitions.has(id);
  }

  list(): SortDefinition[] {
    return [...this.definitions.values()];
  }
}

function priceComparator(valueFor: (model: ModelPrice) => number): SortDefinition["comparator"] {
  return (a, b, direction) => {
    const sign = direction === "asc" ? 1 : -1;
    const diff = sign * (valueFor(a) - valueFor(b));
    if (diff !== 0) return diff;
    return a.canonicalName.localeCompare(b.canonicalName);
  };
}

export function createDefaultSortRegistry(): SortRegistry {
  const registry = new SortRegistry();

  registry.register({
    id: "input",
    label: "Input Rate",
    urlParam: "sort",
    comparator: priceComparator((model) => model.inputPricePerMToken),
  });
  registry.register({
    id: "output",
    label: "Output Rate",
    urlParam: "sort",
    comparator: priceComparator((model) => model.outputPricePerMToken),
  });
  registry.register({
    id: "blended",
    label: "Blended Rate (3:1)",
    urlParam: "sort",
    comparator: priceComparator(blendedPrice),
  });

  return registry;
}
