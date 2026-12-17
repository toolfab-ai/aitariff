# AITariff MVP Implementation Plan

> **Naming history:** this project was originally named *LLM Comparator* (`llm-comparator`, `@llm-comparator/*`, `projects/llm-comparator/`). It was renamed to *AITariff* (`aitariff`, `@aitariff/*`) in the `rename-llm-comparator-to-aitariff` change, and the MCP package is published as `@toolfab-ai/aitariff-mcp`. Commit scopes and paths below use the new names; the original names are kept in the table at the end of this document.

This document defines the atomic, commit-by-commit roadmap for the **AITariff** MVP, fulfilling Backlog items `TASK-2` (`TASK-2.1` through `TASK-2.5`).

---

## 1. Scope Decisions & Principles

1. **Workspace Location:** `projects/aitariff/` as the pnpm monorepo root with `packages/core`, `packages/web`, and `packages/mcp` (`@toolfab-ai/aitariff-mcp`).
2. **Storage:** `localStorage` with versioned schema snapshotting (`schemaVersion: 1`) for offline load (matches `TASK-2.2` AC2).
3. **Workload Scope:** MVP focuses on requests/month, input tokens, output tokens, and prompt cache hit rate (0–95%). Batch offload and reasoning multipliers are structured into the extensible engine interface for post-MVP.
4. **Formula Transparency:** Formula audit breakdown modal is included in MVP; Markdown/CSV export is deferred to post-MVP.
5. **Blended Cost Standard:** Defined as `(3 × input + 1 × output) / 4` (3:1 input/output weight convention).
6. **Query & Filter Budget:** In-memory query/sort budget < 50ms for 3,000+ items.
7. **Tooling & Test Stack:** TypeScript, Vite, React, Vitest for testing, Biome for linting & formatting.

---

## 2. Commit Breakdown & Implementation Sequence

```
Phase 0: Scaffold (TASK-2.4)           C1–C4
Phase 1: Canonical Types (TASK-2.1)    C5–C6
Phase 2: Math Engine (TASK-2.3 AC3)    C7–C10
Phase 3: LiteLLM Adapter (TASK-2.1)    C11–C15
Phase 4: Alias Mapping (TASK-2.1)      C16–C18
Phase 5: Catalog & SWR (TASK-2.2)      C19–C24
Phase 6: UI & URL Sync (TASK-2.3)      C25–C33
Phase 7: MCP CLI (TASK-2.5)            C34–C37
Phase 8: Docs & Manual Verification    C38
```

---

### Phase 0: Workspace & Package Scaffolding (TASK-2.4)

#### C1. `chore(aitariff): scaffold pnpm workspace root`
- **Files:** `projects/aitariff/package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `biome.json`, `.gitignore`, `.nvmrc`
- **Deliverables:** Workspace configuration covering `packages/*`.
- **Verification:** `pnpm install` succeeds cleanly.

#### C2. `chore(core): scaffold @aitariff/core package`
- **Files:** `packages/core/{package.json,tsconfig.json,vitest.config.ts,src/index.ts}`
- **Deliverables:** Core library package configured with Vitest and TS build.
- **Verification:** `pnpm --filter @aitariff/core build && pnpm --filter @aitariff/core test` runs clean.

#### C3. `chore(web): scaffold static SPA with Vite and React`
- **Files:** `packages/web/{package.json,vite.config.ts,index.html,src/main.tsx,src/App.tsx}` with dependency on `@aitariff/core`.
- **Deliverables:** Static SPA base loading core import.
- **Verification:** `pnpm --filter @aitariff/web build` outputs `dist/index.html`.

#### C4. `ci(aitariff): add lint, typecheck, and test workflow`
- **Files:** `.github/workflows/aitariff.yml` (path-filtered to `projects/aitariff/**`).
- **Deliverables:** Local scripts and CI definition for lint, typecheck, test, and build.
- **Verification:** `pnpm -r lint && pnpm -r typecheck && pnpm -r test && pnpm -r build` passes locally.

---

### Phase 1: Canonical Types & Schemas (TASK-2.1 AC1)

#### C5. `feat(core): define canonical ModelPrice and catalog types`
- **Files:** `packages/core/src/types.ts`, `packages/core/src/index.ts`
- **Deliverables:** `ModelPrice` (`id`, `canonicalName`, `provider`, `inputPricePerMToken`, `outputPricePerMToken`, `cacheReadPricePerMToken`, `cacheWritePricePerMToken?`, `contextLength`, `modalities`, `supportsFunctionCalling`, `mode`), `Catalog` (`schemaVersion`, `generatedAt`, `models`).
- **Verification:** Typecheck and type-level test assertions.

#### C6. `feat(core): add zod schemas for raw and canonical data validation`
- **Files:** `packages/core/src/schemas.ts`, `packages/core/tests/schemas.test.ts`
- **Deliverables:** Zod schemas for validation and type inference.
- **Verification:** Tests asserting validation failure on negative prices or missing required fields.

---

### Phase 2: Math Engine (TASK-2.3 AC3)

#### C7. `feat(core): add per-1M token unit conversion utilities`
- **Files:** `packages/core/src/units.ts`, `packages/core/tests/units.test.ts`
- **Deliverables:** High-precision unit conversions between per-token and per-1M-token rates.
- **Verification:** Unit tests verifying IEEE 754 precision on tiny rates (`1.5e-7` -> `0.15`).

#### C8. `feat(core): add workload cost calculator with term breakdown`
- **Files:** `packages/core/src/calculator.ts`, `packages/core/tests/calculator.test.ts`
- **Deliverables:** `computeMonthlyBill(price, workload)` decomposing uncached input, cached read, cache write, and output costs.
- **Verification:** Golden assertions against known manual calculations and input validation bounds.

#### C9. `feat(core): add blended price and provider ranking utilities`
- **Files:** `packages/core/src/ranking.ts`, `packages/core/tests/ranking.test.ts`
- **Deliverables:** `blendedPrice(price)` (3:1 weights), `rankByMonthlyBill(prices, workload)`, `arbitrageSpread(prices)`.
- **Verification:** Stable sort tests and 0% spread checks on single-host models.

#### C10. `test(core): add pricing golden fixtures from vendor docs`
- **Files:** `packages/core/tests/fixtures/golden-prices.json`, `packages/core/tests/golden.test.ts`
- **Deliverables:** Verified vendor pricing fixtures with source URLs and timestamps.
- **Verification:** Test suite verifies calculation against vendor reference figures.

---

### Phase 3: LiteLLM Adapter & Ingestion (TASK-2.1 AC2, AC3)

#### C11. `test(core): add LiteLLM raw fixtures covering edge cases`
- **Files:** `packages/core/tests/fixtures/litellm-sample.json`
- **Deliverables:** Fixture containing `sample_spec`, `alias_of` chains, multimodality, and invalid entries.
- **Verification:** Fixture loader test verifies structure.

#### C12. `feat(core): add CatalogAdapter interface and LiteLLMAdapter skeleton`
- **Files:** `packages/core/src/adapters/types.ts`, `packages/core/src/adapters/litellm.ts`, `packages/core/tests/litellm.test.ts`
- **Deliverables:** Adapter parsing skeleton with `sample_spec` filtering.
- **Verification:** `sample_spec` omitted from output.

#### C13. `feat(core): dereference alias_of entries in LiteLLMAdapter`
- **Files:** `packages/core/src/adapters/litellm.ts`, `packages/core/tests/litellm-alias.test.ts`
- **Deliverables:** Cycle-safe alias dereferencing.
- **Verification:** Resolves multi-hop aliases; skips circular references cleanly.

#### C14. `feat(core): normalize LiteLLM rates to USD per 1M tokens`
- **Files:** `packages/core/src/adapters/litellm.ts`, `packages/core/tests/litellm-normalize.test.ts`
- **Deliverables:** Field mappings for rates, context, and capabilities; token modality filtering.
- **Verification:** Rate normalization checks against raw fixtures.

#### C15. `test(core): cover parse resilience and float precision`
- **Files:** `packages/core/tests/litellm-resilience.test.ts`
- **Deliverables:** Resilience tests against malformed inputs and large mock catalogs.
- **Verification:** 100% test pass on malformed fixtures.

---

### Phase 4: Canonical Alias Mapping (TASK-2.1)

#### C16. `feat(core): add canonical alias registry loader`
- **Files:** `packages/core/src/canonical/registry.ts`, `packages/core/tests/registry.test.ts`
- **Deliverables:** Pattern matcher for regex/substring alias mapping.
- **Verification:** Vendor strings resolve to canonical IDs.

#### C17. `feat(core): wire canonical names into the normalizer`
- **Files:** `packages/core/src/normalize.ts`, `packages/core/tests/normalize.test.ts`
- **Deliverables:** `normalizeCatalog` pipeline outputting canonical entities.
- **Verification:** Multi-provider models grouped under identical `canonicalName`.

#### C18. `feat(core): seed canonical alias table for top models`
- **Files:** `packages/core/data/aliases.json`
- **Deliverables:** Seed mappings for top ~20 open-weight and proprietary models.
- **Verification:** Alias coverage test confirms matching rate.

---

### Phase 5: Catalog Store, SWR & Local Cache (TASK-2.2)

#### C19. `feat(core): add catalog fetcher with injectable fetch`
- **Files:** `packages/core/src/fetch.ts`, `packages/core/tests/fetch.test.ts`
- **Deliverables:** `fetchCatalog` supporting dependency-injected fetch.
- **Verification:** Mock fetch tests verify retrieval and error handling.

#### C20. `feat(core): add in-memory search and multi-facet filter utilities`
- **Files:** `packages/core/src/query.ts`, `packages/core/tests/query.test.ts`
- **Deliverables:** Combinable filtering (search, provider, modality, context length) and sorting.
- **Verification:** Intersection correctness tests.

#### C21. `test(core): benchmark query latency against 50ms budget`
- **Files:** `packages/core/tests/query.bench.test.ts`
- **Deliverables:** Performance test over 3,000 synthetic items.
- **Verification:** Filter + sort run finishes in < 50ms.

#### C22. `feat(web): add useModelCatalog SWR hook`
- **Files:** `packages/web/src/catalog/useModelCatalog.ts`, `packages/web/tests/useModelCatalog.test.tsx`
- **Deliverables:** SWR hook integrating in-fetch normalization.
- **Verification:** Hook returns data on success, error on network failure.

#### C23. `feat(web): persist normalized catalog to localStorage with schema version`
- **Files:** `packages/web/src/catalog/snapshot.ts`, `packages/web/tests/snapshot.test.ts`
- **Deliverables:** Snapshot caching in localStorage with version validation and error recovery.
- **Verification:** Round-trip persistence and schema version bump invalidation tests.

#### C24. `feat(web): serve cached snapshot first, then revalidate`
- **Files:** `packages/web/src/catalog/useModelCatalog.ts`
- **Deliverables:** Instant offline rendering using fallback snapshot data.
- **Verification:** Offline test asserting UI renders from snapshot without network.

---

### Phase 6: Comparison UI, Calculator & URL State Sync (TASK-2.3)

#### C25. `feat(web): render model table with canonical grouping`
- **Files:** `packages/web/src/components/ModelTable.tsx`, `packages/web/src/components/CanonicalGroup.tsx`
- **Deliverables:** Grouped canonical cards with expandable host rows and arbitrage spread badge.
- **Verification:** Component tests asserting correct order (cheapest provider first).

#### C26. `feat(web): add search bar and facet filters`
- **Files:** `packages/web/src/components/SearchBar.tsx`, `packages/web/src/components/FilterPanel.tsx`
- **Deliverables:** Text query, provider multiselect, context slider, modality toggles.
- **Verification:** Interactive filter behavior verified in tests.

#### C27. `feat(web): add sort controls for input, output, and blended cost`
- **Files:** `packages/web/src/components/SortControl.tsx`
- **Deliverables:** Sort selector updating active ordering.
- **Verification:** Component test asserting sort dispatch.

#### C28. `feat(web): add workload calculator panel with presets`
- **Files:** `packages/web/src/components/WorkloadCalculator.tsx`, `packages/web/src/presets.ts`
- **Deliverables:** Monthly requests, tokens, cache hit slider, and architecture presets.
- **Verification:** Preset selection updates inputs and updates computed bills.

#### C29. `feat(core): add URL state codec`
- **Files:** `packages/core/src/urlState.ts`, `packages/core/tests/urlState.test.ts`
- **Deliverables:** Robust bi-directional serializer (`encodeState` / `decodeState`) with defaults fallback.
- **Verification:** Round-trip property tests.

#### C30. `feat(web): sync UI state two-way with URL query parameters`
- **Files:** `packages/web/src/state/useUrlState.ts`, `packages/web/tests/useUrlState.test.ts`
- **Deliverables:** Browser history sync reacting to slider changes and `popstate` events.
- **Verification:** URL changes update state; state updates replace history.

#### C31. `feat(web): wire calculator and filters into URL state`
- **Files:** `packages/web/src/App.tsx`, `packages/web/tests/App.test.tsx`
- **Deliverables:** Integrated main view with live URL state propagation.
- **Verification:** Integration tests verifying loaded URL parameters configure UI.

#### C32. `test(web): add end-to-end smoke test`
- **Files:** `packages/web/tests/e2e/smoke.test.ts`
- **Deliverables:** Component integration test asserting search, slider tweak, and bill calculation.
- **Verification:** Automated smoke run passes.

#### C33. `feat(web): add formula audit modal`
- **Files:** `packages/web/src/components/AuditModal.tsx`
- **Deliverables:** Step-by-step math transparency modal displaying term breakdowns.
- **Verification:** Modal renders substituted values and matches computed bill.

---

### Phase 7: MCP CLI Package (TASK-2.5)

#### C34. `chore(mcp): scaffold @toolfab-ai/aitariff-mcp stdio server`
- **Files:** `packages/mcp/{package.json,tsconfig.json,src/index.ts}`
- **Deliverables:** Stdio server using `@modelcontextprotocol/sdk`.
- **Verification:** Server starts and completes protocol handshake over stdio.

#### C35. `feat(mcp): add compare_models tool`
- **Files:** `packages/mcp/src/tools/compareModels.ts`, `packages/mcp/tests/compareModels.test.ts`
- **Deliverables:** Tool returning sorted provider prices and spread for canonical models.
- **Verification:** Invocation test returns expected provider rankings.

#### C36. `feat(mcp): add calculate_workload tool`
- **Files:** `packages/mcp/src/tools/calculateWorkload.ts`, `packages/mcp/tests/calculateWorkload.test.ts`
- **Deliverables:** Tool returning calculated monthly bills across providers.
- **Verification:** Tool output matches golden calculations.

#### C37. `test(mcp): verify stdio execution through npx-style invocation`
- **Files:** `packages/mcp/tests/stdio.test.ts`
- **Deliverables:** Node spawn test sending MCP JSON-RPC messages.
- **Verification:** Subprocess exits cleanly after executing tool calls.

---

### Phase 8: Docs & Manual Verification Handoff

#### C38. `docs(aitariff): add README and manual verification guide`
- **Files:** `projects/aitariff/README.md`, `CHANGELOG.md` (`[Unreleased]`), `projects/aitariff/docs/manual-verification.md`
- **Deliverables:** Full developer and user documentation.
- **Verification:** Manual verification checklist ready for handoff.

---

## Appendix: Naming History

| Item | Original (historical) | Current |
|---|---|---|
| Project name | LLM Comparator | AITariff |
| Monorepo root path | `projects/llm-comparator/` | repository root (planning-doc paths use `projects/aitariff/`) |
| Core package | `@llm-comparator/core` | `@aitariff/core` |
| Web package | `@llm-comparator/web` | `@aitariff/web` |
| MCP package | `@llm-comparator/mcp` | `@toolfab-ai/aitariff-mcp` |
| CI workflow | `.github/workflows/llm-comparator.yml` | `.github/workflows/ci.yml` |
