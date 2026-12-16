import type { ModelPrice } from "../types.js";
import { perTokenToPerM } from "../units.js";
import type { AdapterResult, CatalogAdapter } from "./types.js";

type RawEntry = Record<string, unknown>;
type Parsed<T> = { ok: true; value: T } | { ok: false; reason: string };
interface ResolvedEntry {
  entry: RawEntry;
  targetId: string;
}

const SAMPLE_SPEC_KEY = "sample_spec";
const PAYLOAD_ID = "<payload>";
const ALLOWED_MODES = new Set(["chat", "completion"]);

export class LiteLLMAdapter implements CatalogAdapter<unknown> {
  parse(raw: unknown): AdapterResult {
    if (!isRecord(raw)) {
      return { models: [], skipped: [{ id: PAYLOAD_ID, reason: "Raw payload is not an object" }] };
    }

    const models: ModelPrice[] = [];
    const skipped: AdapterResult["skipped"] = [];

    // First pass: dereference aliases and resolve ground entries
    const resolvedEntries = new Map<string, ResolvedEntry>();

    for (const [id, entry] of Object.entries(raw)) {
      if (id === SAMPLE_SPEC_KEY) continue;
      if (!isRecord(entry)) {
        skipped.push({ id, reason: "Entry is not an object" });
        continue;
      }

      if (typeof entry.alias_of === "string") {
        const resolution = dereferenceAlias(id, raw);
        if (!resolution.ok) {
          skipped.push({ id, reason: resolution.reason });
          continue;
        }
        resolvedEntries.set(id, resolution.value);
      } else {
        resolvedEntries.set(id, { entry, targetId: id });
      }
    }

    // Second pass: map to ModelPrice or report skip reasons
    for (const [id, { entry, targetId }] of resolvedEntries.entries()) {
      if (typeof entry.mode !== "string" || !ALLOWED_MODES.has(entry.mode)) {
        skipped.push({
          id,
          reason: `Skipped non-conversational mode: ${String(entry.mode)}`,
        });
        continue;
      }

      const mapped = toModelPrice(id, targetId, entry);
      if (mapped.ok) {
        models.push(mapped.value);
      } else {
        skipped.push({ id, reason: mapped.reason });
      }
    }

    return { models, skipped };
  }
}

function dereferenceAlias(startId: string, raw: Record<string, unknown>): Parsed<ResolvedEntry> {
  let currentId = startId;
  const visited = new Set<string>([startId]);

  while (true) {
    const entry = raw[currentId];
    if (!isRecord(entry)) {
      return { ok: false, reason: `Dangling alias_of target: ${currentId}` };
    }

    if (typeof entry.alias_of !== "string") {
      return { ok: true, value: { entry, targetId: currentId } };
    }

    currentId = entry.alias_of;
    if (visited.has(currentId)) {
      return { ok: false, reason: `Circular alias_of detected: ${startId} -> ${currentId}` };
    }
    visited.add(currentId);
  }
}

function toModelPrice(id: string, targetId: string, entry: RawEntry): Parsed<ModelPrice> {
  const input = readNumber(entry, "input_cost_per_token");
  if (!input.ok) return input;
  const output = readNumber(entry, "output_cost_per_token");
  if (!output.ok) return output;
  const cacheRead = readNumber(entry, "cache_read_input_token_cost");
  if (!cacheRead.ok) return cacheRead;
  const cacheWrite = readNumber(entry, "cache_creation_input_token_cost");
  if (!cacheWrite.ok) return cacheWrite;
  const context = readNumber(entry, "max_input_tokens", entry.max_tokens);
  if (!context.ok) return context;

  const inputPerToken = input.value ?? 0;

  return {
    ok: true,
    value: {
      id,
      canonicalName: targetId,
      provider: providerOf(id, entry),
      inputPricePerMToken: perTokenToPerM(inputPerToken),
      outputPricePerMToken: perTokenToPerM(output.value ?? 0),
      cacheReadPricePerMToken: perTokenToPerM(cacheRead.value ?? inputPerToken),
      cacheWritePricePerMToken:
        cacheWrite.value !== undefined ? perTokenToPerM(cacheWrite.value) : undefined,
      contextLength: context.value ?? 0,
      modalities: entry.supports_vision === true ? ["text", "vision"] : ["text"],
      supportsFunctionCalling: Boolean(entry.supports_function_calling),
      mode: entry.mode as string,
    },
  };
}

function readNumber(
  entry: RawEntry,
  field: string,
  fallback?: unknown,
): Parsed<number | undefined> {
  const raw = entry[field] !== undefined ? entry[field] : fallback;
  if (raw === undefined) return { ok: true, value: undefined };
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    return { ok: false, reason: `Invalid ${field}: ${JSON.stringify(raw) ?? String(raw)}` };
  }
  if (raw < 0) return { ok: false, reason: `Negative ${field}: ${raw}` };
  return { ok: true, value: raw };
}

function providerOf(id: string, entry: RawEntry): string {
  if (typeof entry.litellm_provider === "string" && entry.litellm_provider.length > 0) {
    return entry.litellm_provider;
  }
  const slash = id.indexOf("/");
  return slash > 0 ? id.slice(0, slash) : "unknown";
}

function isRecord(value: unknown): value is RawEntry {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
