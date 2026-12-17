import { blendedPrice } from "./ranking.js";
import type { ModelPrice } from "./types.js";

export interface FilterCriteria {
  providers?: string[];
  modalities?: string[];
  minContextLength?: number;
  /** Reserved: ModelPrice carries no open-weight/proprietary field, so this is not applied yet. */
  isProprietary?: boolean;
}

export type SortKey = "input" | "output" | "blended";
export type SortDirection = "asc" | "desc";

/** Case-insensitive substring match on model id and canonical name. An empty query matches all. */
export function searchModels(models: ModelPrice[], query: string): ModelPrice[] {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) return models;
  return models.filter(
    (model) =>
      model.id.toLowerCase().includes(needle) || model.canonicalName.toLowerCase().includes(needle),
  );
}

/**
 * Combines facets with AND. Providers match any listed value (OR);
 * modalities must all be present.
 */
export function filterModels(models: ModelPrice[], criteria: FilterCriteria): ModelPrice[] {
  const { providers, modalities, minContextLength } = criteria;
  return models.filter((model) => {
    if (providers && providers.length > 0 && !providers.includes(model.provider)) {
      return false;
    }
    if (modalities && !modalities.every((modality) => model.modalities.includes(modality))) {
      return false;
    }
    if (minContextLength !== undefined && model.contextLength < minContextLength) {
      return false;
    }
    return true;
  });
}

export function sortModels(
  models: ModelPrice[],
  sortBy: SortKey,
  direction: SortDirection = "asc",
): ModelPrice[] {
  const valueFor = sortValueSelector(sortBy);
  const sign = direction === "asc" ? 1 : -1;
  return [...models].sort((a, b) => {
    const diff = sign * (valueFor(a) - valueFor(b));
    if (diff !== 0) return diff;
    return a.canonicalName.localeCompare(b.canonicalName);
  });
}

function sortValueSelector(sortBy: SortKey): (model: ModelPrice) => number {
  switch (sortBy) {
    case "input":
      return (model) => model.inputPricePerMToken;
    case "output":
      return (model) => model.outputPricePerMToken;
    case "blended":
      return blendedPrice;
  }
}
